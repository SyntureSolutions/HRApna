import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import PulseSurvey from '@/lib/db/models/engagement/PulseSurvey';
import Employee from '@/lib/db/models/payroll/Employee';
import jwt from 'jsonwebtoken';
import { sendEmail } from '@/lib/email/service';
import { getSurveyTemplate } from '@/lib/email/templates/index';

const JWT_SECRET = process.env.JWT_SECRET;

export async function GET(req) {
    try {
        await dbConnect();

        // Check for admin/supervisor token
        const token = req.cookies.get('authToken')?.value;
        if (!token) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

        const decoded = jwt.verify(token, JWT_SECRET);

        let query = {};
        if (!['admin', 'hr', 'org_admin'].includes(decoded.role)) {
            // For non-admins/HR, only show published surveys
            query.status = 'Published';
            
            // Check start/end dates if they exist
            const now = new Date();
            query.$and = [
                { $or: [{ startDate: { $lte: now } }, { startDate: { $exists: false } }] },
                { $or: [{ endDate: { $gte: now } }, { endDate: { $exists: false } }] }
            ];

            // Filter by targetEmployees if not empty
            // To do this properly, we need to know the employee's Object ID.
            // Let's find the Employee record first.
            const employee = await Employee.findOne({ 
                $or: [
                    { 'personalDetails.email': decoded.email }, // assuming token has email or we need to use user ID
                    { _id: decoded.id },
                    { userId: decoded.id }
                ]
            });

            if (employee) {
                query.$or = [
                    { targetEmployees: { $exists: false } },
                    { targetEmployees: { $size: 0 } },
                    { targetEmployees: employee._id }
                ];
            } else {
                // If they are not an employee, only show global surveys
                query.$or = [
                    { targetEmployees: { $exists: false } },
                    { targetEmployees: { $size: 0 } }
                ];
            }
        }

        const surveys = await PulseSurvey.find(query).sort({ createdAt: -1 });
        return NextResponse.json({ success: true, surveys });
    } catch (error) {
        console.error('Fetch surveys error:', error);
        return NextResponse.json({ message: 'Server error: ' + error.message }, { status: 500 });
    }
}

export async function POST(req) {
    try {
        await dbConnect();

        const token = req.cookies.get('authToken')?.value;
        if (!token) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

        const decoded = jwt.verify(token, JWT_SECRET);
        if (!['admin', 'hr', 'org_admin'].includes(decoded.role)) {
            return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
        }

        const body = await req.json();
        const survey = await PulseSurvey.create({
            ...body,
            createdBy: decoded.id
        });

        // Trigger email notification if survey is published
        if (survey.status === 'Published') {
            const dashboardUrl = req.headers.get('origin') || process.env.NEXT_PUBLIC_APP_URL;
            const employees = await Employee.find({ email: { $exists: true } }).select('email');
            const emails = employees.map(emp => emp.email).filter(Boolean);

            if (emails.length > 0) {
                const emailHtml = getSurveyTemplate(survey.title, dashboardUrl);
                // In production, you might want to send this in batches or via a queue
                // For now, we'll send to all recipients in BCC to keep it simple and efficient
                await sendEmail({
                    to: emails, // sendEmail utility handles array
                    subject: `New Pulse Survey: ${survey.title}`,
                    html: emailHtml
                });
            }
        }

        return NextResponse.json({ success: true, survey }, { status: 201 });
    } catch (error) {
        console.error('Create survey error:', error);
        return NextResponse.json({ message: 'Server error: ' + error.message }, { status: 500 });
    }
}

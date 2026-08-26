import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import PulseResponse from '@/lib/db/models/engagement/PulseResponse';
import PulseSurvey from '@/lib/db/models/engagement/PulseSurvey';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET;

export async function GET(req) {
    try {
        await dbConnect();

        const token = req.cookies.get('authToken')?.value;
        if (!token) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

        const decoded = jwt.verify(token, JWT_SECRET);
        const { searchParams } = new URL(req.url);
        const surveyId = searchParams.get('surveyId');

        if (['admin', 'hr', 'org_admin'].includes(decoded.role?.toLowerCase())) {
            const query = surveyId ? { surveyId } : {};
            const responses = await PulseResponse.find(query).populate('employeeId', 'personalDetails.firstName personalDetails.lastName');
            return NextResponse.json({ success: true, responses });
        } else {
            // Employee: Fetch only their responses
            const query = { employeeId: decoded.id };
            if (surveyId) query.surveyId = surveyId;
            const responses = await PulseResponse.find(query);
            return NextResponse.json({ success: true, responses });
        }
    } catch (error) {
        console.error('Fetch responses error:', error);
        return NextResponse.json({ message: 'Server error' }, { status: 500 });
    }
}

export async function POST(req) {
    try {
        await dbConnect();

        const token = req.cookies.get('authToken')?.value;
        if (!token) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

        const decoded = jwt.verify(token, JWT_SECRET);
        const body = await req.json();

        // 1. Validate the Survey exists and is active
        const survey = await PulseSurvey.findById(body.surveyId);
        if (!survey) {
            return NextResponse.json({ message: 'Survey not found' }, { status: 404 });
        }

        const now = new Date();
        if (survey.endDate && new Date(survey.endDate) < now) {
            return NextResponse.json({ message: 'This survey has ended and is no longer accepting responses.' }, { status: 400 });
        }
        if (survey.startDate && new Date(survey.startDate) > now) {
            return NextResponse.json({ message: 'This survey has not started yet.' }, { status: 400 });
        }

        // 2. Resolve the actual Employee ID
        const User = (await import('@/lib/db/models/User')).default;
        const Employee = (await import('@/lib/db/models/payroll/Employee')).default;
        
        let employeeId = decoded.id; // Fallback
        
        const employeeRecord = await Employee.findOne({ 
            $or: [
                { _id: decoded.id }, 
                { userId: decoded.id }
            ] 
        });

        if (employeeRecord) {
            employeeId = employeeRecord._id;
        } else {
            // Try to find if the user has an email matching an employee
            if (decoded.email) {
                const empByEmail = await Employee.findOne({ 'personalDetails.email': decoded.email });
                if (empByEmail) employeeId = empByEmail._id;
            }
        }

        // 3. Prevent duplicate responses
        const existing = await PulseResponse.findOne({
            surveyId: body.surveyId,
            employeeId: employeeId
        });

        if (existing) {
            return NextResponse.json({ message: 'You have already submitted a response for this survey' }, { status: 400 });
        }

        const response = await PulseResponse.create({
            ...body,
            employeeId: employeeId
        });

        return NextResponse.json({ success: true, response }, { status: 201 });
    } catch (error) {
        console.error('Submit response error:', error);
        return NextResponse.json({ message: 'Server error' }, { status: 500 });
    }
}

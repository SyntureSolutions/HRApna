import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import HelpdeskTicket from "@/lib/db/models/HelpdeskTicket";
import Employee from "@/lib/db/models/payroll/Employee";
import User from "@/lib/db/models/User";
import Notification from "@/lib/db/models/notifications/NotificationConfig";

export async function GET(request) {
    try {
        await dbConnect();
        const { searchParams } = new URL(request.url);
        const employeeId = searchParams.get("employeeId"); // Filter by employee
        const status = searchParams.get("status");

        let query = {};
        if (employeeId) {
            let emp = null;
            if (!employeeId.match(/^[0-9a-fA-F]{24}$/)) {
                emp = await Employee.findOne({ employeeId: employeeId });
            } else {
                emp = await Employee.findById(employeeId);
                if (!emp) {
                    const userRec = await User.findById(employeeId);
                    if (userRec && userRec.employeeId) {
                        emp = await Employee.findOne({ employeeId: userRec.employeeId });
                    }
                }
            }
            if (emp) {
                query.employee = emp._id;
            } else {
                // If we absolutely can't find an employee, query with a non-matching ID so it returns empty safely
                query.employee = employeeId;
            }
        }
        if (status) query.status = status;

        const tickets = await HelpdeskTicket.find(query)
            .populate("employee", "personalDetails.firstName personalDetails.lastName")
            .populate("assignedTo", "name")
            .sort({ createdAt: -1 });

        return NextResponse.json(tickets);
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        await dbConnect();
        const body = await request.json();
        console.log("Helpdesk POST Body:", body);

        // Simple validation
        if (!body.subject || !body.description || !body.employee) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        let employeeObjectId = body.employee;

        // Try to find the employee to get the correct ObjectId
        // Check if it's already a valid ObjectId
        let emp = null;
        if (employeeObjectId.match(/^[0-9a-fA-F]{24}$/)) {
            emp = await Employee.findById(employeeObjectId);
        }

        // If not found by ID or not an ID, try by employeeId string
        if (!emp) {
            emp = await Employee.findOne({ employeeId: employeeObjectId });
        }

        // If STILL not found, it might be a User _id. Try to find the User, then their Employee profile.
        if (!emp && employeeObjectId.match(/^[0-9a-fA-F]{24}$/)) {
            const userRec = await User.findById(employeeObjectId);
            if (userRec && userRec.employeeId) {
                emp = await Employee.findOne({ employeeId: userRec.employeeId });
            }
        }
        if (!emp) {
            console.log("Employee not found for ID:", employeeObjectId);
            return NextResponse.json({ error: "Employee record not found. Please ensure you have an active Employee profile." }, { status: 404 });
        }

        employeeObjectId = emp._id; // Use the resolved ObjectId

        const newTicket = await HelpdeskTicket.create({
            ...body,
            employee: employeeObjectId
        });

        // Notify HR
        await Notification.create({
            type: 'helpdesk-ticket',
            title: 'New Helpdesk Ticket',
            message: `${emp.personalDetails?.firstName || 'An employee'} raised a ticket: ${body.subject}`,
            organization: emp.jobDetails?.organizationId,
            employee: emp._id,
            priority: body.priority === 'High' ? 'high' : 'medium'
        });

        return NextResponse.json(newTicket, { status: 201 });
    } catch (error) {
        console.error("Helpdesk Create Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

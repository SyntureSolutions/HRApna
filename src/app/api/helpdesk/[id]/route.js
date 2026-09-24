import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import HelpdeskTicket from "@/lib/db/models/HelpdeskTicket";
import Employee from "@/lib/db/models/payroll/Employee";
import Notification from "@/lib/db/models/notifications/NotificationConfig";

export async function GET(request, { params }) {
    try {
        await dbConnect();
        const { id } = await params;

        const ticket = await HelpdeskTicket.findById(id)
            .populate("employee", "personalDetails")
            .populate("assignedTo", "name")
            .populate("comments.user", "name");

        if (!ticket) {
            return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
        }

        return NextResponse.json(ticket);
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function PUT(request, { params }) {
    try {
        await dbConnect();
        const { id } = await params;
        const body = await request.json();

        const ticket = await HelpdeskTicket.findById(id);
        if (!ticket) {
            return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
        }

        // Handle Comment Addition
        if (body.newComment) {
            ticket.comments.push({
                user: body.newComment.userId,
                userName: body.newComment.userName,
                message: body.newComment.message,
                date: new Date(),
            });
        }

        // Handle Status/Priority/Assignment Updates
        if (body.status) ticket.status = body.status;
        if (body.priority) ticket.priority = body.priority;
        if (body.assignedTo !== undefined) ticket.assignedTo = body.assignedTo || null;

        await ticket.save();

        if (body.newComment || body.status) {
            const emp = await Employee.findById(ticket.employee);
            
            // Avoid notifying the person who made the change (if employee replies to their own ticket)
            // Ideally we'd check if `body.newComment.userId !== emp.employeeId` etc, but this ensures they get notified when HR does something
            await Notification.create({
                type: 'helpdesk-ticket',
                title: 'Helpdesk Update',
                message: body.newComment ? `New reply on your ticket: ${ticket.subject}` : `Ticket status changed to ${ticket.status}: ${ticket.subject}`,
                organization: emp?.jobDetails?.organizationId,
                employee: ticket.employee,
                priority: 'medium'
            });
        }

        return NextResponse.json(ticket);
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

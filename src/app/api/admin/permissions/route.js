import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import RolePermission from '@/lib/db/models/admin/RolePermission';
import { getSession } from '@/lib/auth/getSession';

export const dynamic = 'force-dynamic';


// GET all role permissions
export async function GET() {
    try {
        await dbConnect();
        const permissions = await RolePermission.find({});
        
        // If empty, return a default template
        if (!permissions || permissions.length === 0) {
            const defaults = [
                { role: "org_admin", allowedModules: ["Employee Directory", "Attendance Directory", "Shift Management", "Project Management", "CRM Management", "Geo Location Settings", "User Management", "Permissions & Access", "Run Payroll (Batch)", "Payslip Generation", "Payroll Reports", "Tax Documents", "Payroll Settings"] },
                { role: "hr", allowedModules: ["My Portal", "Attendance Punch", "Employee Directory", "Attendance Directory", "Shift Management", "Holiday Management", "Project Management", "Vendor Management", "Recruitment", "Payroll Reports", "Leave Stats", "Leave Approvals", "WFH Approvals", "Field Visit Approvals", "Timesheet Approvals", "My Timesheet", "Reimbursement Approvals", "My Reimbursements", "Run Payroll (Batch)", "Payslip Generation", "Tax Documents", "HR Helpdesk"] },
                { role: "supervisor", allowedModules: ["My Portal", "Attendance Punch", "Attendance Directory", "Leave Stats", "Leave Approvals", "My Timesheet"] },
                { role: "employee", allowedModules: ["My Portal", "My Leaves", "Attendance Punch", "My Timesheet", "My Reimbursements", "HR Helpdesk"] }
            ];
            
            // Insert defaults so they exist
            await RolePermission.insertMany(defaults);
            return NextResponse.json(defaults);
        }

        return NextResponse.json(permissions);
    } catch (error) {
        console.error("Error fetching permissions:", error);
        // Fallback for when MongoDB connection times out (e.g. EAI_AGAIN)
        const defaults = [
            { role: "org_admin", allowedModules: ["Employee Directory", "Attendance Directory", "Shift Management", "Project Management", "CRM Management", "Geo Location Settings", "User Management", "Permissions & Access", "Run Payroll (Batch)", "Payslip Generation", "Payroll Reports", "Tax Documents", "Payroll Settings", "My Portal"] },
            { role: "hr", allowedModules: ["My Portal", "Attendance Punch", "Employee Directory", "Attendance Directory", "Shift Management", "Holiday Management", "Project Management", "Vendor Management", "Recruitment", "Payroll Reports", "Leave Stats", "Leave Approvals", "WFH Approvals", "Field Visit Approvals", "Timesheet Approvals", "My Timesheet", "Reimbursement Approvals", "My Reimbursements", "Run Payroll (Batch)", "Payslip Generation", "Tax Documents", "HR Helpdesk"] },
            { role: "supervisor", allowedModules: ["My Portal", "Attendance Punch", "Attendance Directory", "Leave Stats", "Leave Approvals", "My Timesheet"] },
            { role: "employee", allowedModules: ["My Portal", "My Leaves", "Attendance Punch", "My Timesheet", "My Reimbursements", "HR Helpdesk"] }
        ];
        return NextResponse.json(defaults);
    }
}

// UPDATE a role's permissions
export async function PUT(request) {
    try {
        const session = await getSession();
        if (!session || session.role !== 'org_admin') {
            return NextResponse.json({ error: "Unauthorized. Only Org Admin can change permissions." }, { status: 403 });
        }

        await dbConnect();
        const body = await request.json();
        const { role, allowedModules } = body;

        if (!role || !allowedModules) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        const updated = await RolePermission.findOneAndUpdate(
            { role },
            { allowedModules },
            { new: true, upsert: true }
        );

        return NextResponse.json({ success: true, updated });
    } catch (error) {
        console.error("Error fetching permissions:", error);
        // Fallback for when MongoDB connection times out (e.g. EAI_AGAIN)
        const defaults = [
            { role: "org_admin", allowedModules: ["Employee Directory", "Attendance Directory", "Shift Management", "Project Management", "CRM Management", "Geo Location Settings", "User Management", "Permissions & Access", "Run Payroll (Batch)", "Payslip Generation", "Payroll Reports", "Tax Documents", "Payroll Settings", "My Portal"] },
            { role: "hr", allowedModules: ["My Portal", "Attendance Punch", "Employee Directory", "Attendance Directory", "Shift Management", "Holiday Management", "Project Management", "Vendor Management", "Recruitment", "Payroll Reports", "Leave Stats", "Leave Approvals", "WFH Approvals", "Field Visit Approvals", "Timesheet Approvals", "My Timesheet", "Reimbursement Approvals", "My Reimbursements", "Run Payroll (Batch)", "Payslip Generation", "Tax Documents", "HR Helpdesk"] },
            { role: "supervisor", allowedModules: ["My Portal", "Attendance Punch", "Attendance Directory", "Leave Stats", "Leave Approvals", "My Timesheet"] },
            { role: "employee", allowedModules: ["My Portal", "My Leaves", "Attendance Punch", "My Timesheet", "My Reimbursements", "HR Helpdesk"] }
        ];
        return NextResponse.json(defaults);
    }
}
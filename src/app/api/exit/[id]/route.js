import dbConnect from "@/lib/dbConnect";
import ExitRequest from "@/lib/db/models/ExitRequest";
import Employee from "@/lib/db/models/payroll/Employee";
import User from "@/lib/db/models/User";
import { NextResponse } from "next/server";

export async function GET(request, { params }) {
    try {
        await dbConnect();
        const { id } = await params;
        const exitRequest = await ExitRequest.findById(id).populate("employee", "personalDetails jobDetails payslipStructure leaveQuotas");
        if (!exitRequest) {
            return NextResponse.json({ error: "Exit request not found" }, { status: 404 });
        }
        return NextResponse.json(exitRequest);
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function PUT(request, { params }) {
    try {
        await dbConnect();
        const { id } = await params;
        const body = await request.json();

        const exitRequest = await ExitRequest.findById(id);
        if (!exitRequest) {
            return NextResponse.json({ error: "Exit request not found" }, { status: 404 });
        }

        // Logic for Status Updates based on approvals
        // If Manager approves, status -> Manager_Approved
        if (body.outcome === "ManagerApprove") {
            exitRequest.managerApproval = {
                status: "Approved",
                approvedBy: body.approvedBy,
                approvalDate: new Date(),
                comments: body.comments
            };
            exitRequest.status = "Manager_Approved";
        } else if (body.outcome === "ManagerReject") {
            exitRequest.managerApproval = {
                status: "Rejected",
                approvedBy: body.approvedBy,
                approvalDate: new Date(),
                comments: body.comments
            };
            exitRequest.status = "Rejected";
        }

        // If HR approves (after Manager), status -> HR_Approved (or Completed/Processing?)
        // Let's say HR_Approved starts the clearance process
        if (body.outcome === "HRApprove") {
            exitRequest.hrApproval = {
                status: "Approved",
                approvedBy: body.approvedBy,
                approvalDate: new Date(),
                comments: body.comments
            };
            exitRequest.status = "HR_Approved";
        }

        // Clearance Updates
        if (body.clearanceType) { // e.g., 'it', 'finance', 'admin'
            exitRequest.clearanceStatus[body.clearanceType] = {
                status: body.status, // Cleared
                remarks: body.remarks,
                clearedBy: body.clearedBy,
                clearedDate: new Date()
            };
        }

        // Generic update fallback
        if (body.status && !body.outcome) {
            exitRequest.status = body.status;
        }



        // Save any other fields passed directly
        if (body.lastWorkingDate) exitRequest.lastWorkingDate = body.lastWorkingDate;
        if (body.fnfStatus) exitRequest.fnfStatus = body.fnfStatus;

        await exitRequest.save();
        
        // Deactivate employee if F&F is completed
        if (body.status === 'Completed') {
            try {
                await Employee.findByIdAndUpdate(exitRequest.employee, { employmentStatus: 'Exited' });
                // If there's a reference to User, we should update it. Often we can find User by employee ID.
                await User.findOneAndUpdate({ employeeId: exitRequest.employee }, { status: 'Inactive', isActive: false });
            } catch (err) {
                console.error("Failed to deactivate employee:", err);
            }
        }

        
        // Deactivate employee if F&F is completed
        if (body.status === 'Completed') {
            try {
                await Employee.findByIdAndUpdate(exitRequest.employee, { employmentStatus: 'Exited' });
                // If there's a reference to User, we should update it. Often we can find User by employee ID.
                await User.findOneAndUpdate({ employeeId: exitRequest.employee }, { status: 'Inactive', isActive: false });
            } catch (err) {
                console.error("Failed to deactivate employee:", err);
            }
        }


        return NextResponse.json(exitRequest);
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
    }
}

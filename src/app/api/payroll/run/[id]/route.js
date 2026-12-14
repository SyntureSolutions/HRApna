import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import PayrollRun from '@/lib/db/models/payroll/PayrollRun';
import Payslip from '@/lib/db/models/payroll/Payslip';
import RetroAdjustment from '@/lib/db/models/payroll/RetroAdjustment';
import Employee from '@/lib/db/models/payroll/Employee';
import Reimbursement from '@/lib/db/models/payroll/Reimbursement';
import { logActivity } from '@/lib/logger';
import { withHR } from '@/lib/auth/withAuth';

async function getHandler(request, { params }) {
    try {
        await dbConnect();
        const { id } = await params;
        const run = await PayrollRun.findById(id)
            .populate('organizationId', 'name')
            .populate('generatedBy', 'name');

        if (!run) return NextResponse.json({ error: "Payroll run not found" }, { status: 404 });
        
        // Tenant isolation check
        if (request.session.role !== 'super_admin' && run.organizationId._id.toString() !== request.orgId) {
             return NextResponse.json({ error: "Forbidden: Run belongs to another organization" }, { status: 403 });
        }
        
        return NextResponse.json(run);
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

async function putHandler(request, { params }) {
    try {
        await dbConnect();
        const { id } = await params;
        const body = await request.json();
        const { status, updatedBy } = body;

        const run = await PayrollRun.findById(id);
        if (!run) return NextResponse.json({ error: "Payroll run not found" }, { status: 404 });

        // Tenant isolation check
        if (request.session.role !== 'super_admin' && run.organizationId.toString() !== request.orgId) {
             return NextResponse.json({ error: "Forbidden: Run belongs to another organization" }, { status: 403 });
        }

        // Prevent transitions from Locked/Cancelled
        if (run.status === 'Locked' || run.status === 'Cancelled') {
            return NextResponse.json({ error: "Cannot modify a Locked or Cancelled payroll run." }, { status: 400 });
        }

        run.status = status || run.status;
        if (status === 'Locked') {
            run.lockedBy = updatedBy;
            run.lockedAt = new Date();
            
            // Update all Draft payslips generated in this run to Final
            // Assuming payslips are generated for run.month and run.year, for the run.organizationId
            // We find the employees of this organization and update their payslips
            const employees = await Employee.find({
                'jobDetails.organizationId': run.organizationId
            });
            const employeeIds = employees.map(e => e._id);
            
            await Payslip.updateMany({
                employee: { $in: employeeIds },
                month: run.month,
                year: run.year,
                status: 'Draft'
            }, {
                $set: { 
                    status: 'Final',
                    payrollRunId: run._id,
                    organizationId: run.organizationId
                }
            });
        }

        await run.save();

        await logActivity({
            action: "updated",
            entity: "PayrollRun",
            entityId: run.runId,
            description: `Payroll run status changed to ${run.status}`,
            performedBy: { userId: updatedBy },
            req: request
        });

        return NextResponse.json(run);
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

async function deleteHandler(request, { params }) {
    try {
        await dbConnect();
        const { id } = await params;

        const run = await PayrollRun.findById(id);
        if (!run) return NextResponse.json({ error: "Payroll run not found" }, { status: 404 });

        // Tenant isolation check
        if (request.session.role !== 'super_admin' && run.organizationId.toString() !== request.orgId) {
             return NextResponse.json({ error: "Forbidden: Run belongs to another organization" }, { status: 403 });
        }

        if (run.status === 'Locked') {
            return NextResponse.json({ error: "Cannot rollback a Locked payroll run." }, { status: 400 });
        }

        // Rollback only THIS company's draft payslips for the month (never other companies')
        await Payslip.deleteMany({
            month: run.month,
            year: run.year,
            status: 'Draft',
            $or: [{ payrollRunId: run._id }, { organizationId: run.organizationId }]
            // Note: Only delete Drafts to avoid deleting manually finalized/legacy slips
        });

        const orgEmployeeIds = (await Employee.find(
            { 'jobDetails.organizationId': run.organizationId }, { _id: 1 }
        ).lean()).map(e => e._id);

        // Reset this company's Retros to 'Pending'
        await RetroAdjustment.updateMany(
            { employeeId: { $in: orgEmployeeIds }, appliedInMonth: run.month, appliedInYear: run.year },
            { status: 'Pending', $unset: { appliedInMonth: 1, appliedInYear: 1 } }
        );

        // Reimbursements paid in this run go back to 'Approved' so the next run pays them
        await Reimbursement.updateMany(
            { employee: { $in: orgEmployeeIds }, status: 'Processed', processedInMonth: run.month, processedInYear: run.year },
            { $set: { status: 'Approved' }, $unset: { processedInMonth: 1, processedInYear: 1 } }
        );

        await PayrollRun.findByIdAndDelete(id);

        await logActivity({
            action: "deleted",
            entity: "PayrollRun",
            entityId: run.runId,
            description: `Rolled back and deleted payroll run for ${run.month}/${run.year}`,
            performedBy: { userId: run.generatedBy },
            req: request
        });

        return NextResponse.json({ message: "Payroll run rolled back and deleted successfully" });
    } catch (error) {
        console.error("Rollback Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export const GET = withHR(getHandler);
export const PUT = withHR(putHandler);
export const DELETE = withHR(deleteHandler);

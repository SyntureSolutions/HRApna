import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import Employee from "@/lib/db/models/payroll/Employee";
import LeaveLedger from "@/lib/db/models/payroll/LeaveLedger";
import { withHR } from "@/lib/auth/withAuth";

async function getHandler(request) {
    try {
        await dbConnect();

        const query = { status: 'Active' };
        if (request.orgId) {
            query['jobDetails.organizationId'] = request.orgId;
        }

        // Get all active employees for this org
        const employees = await Employee.find(query)
            .select('personalDetails jobDetails employeeId')
            .lean();

        // Get latest ledger entry for all employees for Casual, Sick, and Earned
        // We can group by employeeId and leaveTypeCode to get the latest balance
        const balancesData = await Promise.all(employees.map(async (emp) => {
            const types = ['Casual', 'Sick', 'Earned'];
            const balances = {};
            
            for (const type of types) {
                const latestLedger = await LeaveLedger.findOne({ 
                    employeeId: emp._id, 
                    leaveTypeCode: type 
                }).sort({ effectiveDate: -1, createdAt: -1 }).lean();
                
                balances[type] = latestLedger ? latestLedger.balanceAfter : 0;
            }
            
            return {
                _id: emp._id,
                employeeId: emp.employeeId,
                name: `${emp.personalDetails?.firstName} ${emp.personalDetails?.lastName}`,
                department: emp.jobDetails?.department,
                designation: emp.jobDetails?.designation,
                balances
            };
        }));

        return NextResponse.json({
            success: true,
            data: balancesData
        });

    } catch (error) {
        console.error("Error fetching leave balances:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export const GET = withHR(getHandler);

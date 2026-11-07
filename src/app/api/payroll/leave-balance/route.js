import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import LeaveLedger from "@/lib/db/models/payroll/LeaveLedger";
import Employee from "@/lib/db/models/payroll/Employee";
import mongoose from "mongoose";

/**
 * GET /api/payroll/leave-balance?employeeId=xxx
 * Returns leave balance summary for an employee.
 * Auto-initializes default quotas if none exist yet.
 */
export async function GET(request) {
    try {
        await dbConnect();
        const { searchParams } = new URL(request.url);
        const employeeId = searchParams.get("employeeId");

        if (!employeeId) {
            return NextResponse.json({ error: "employeeId is required" }, { status: 400 });
        }

        let employee = null;
        if (mongoose.Types.ObjectId.isValid(employeeId)) {
            employee = await Employee.findById(employeeId);
        }
        if (!employee) {
            employee = await Employee.findOne({
                employeeId: { $regex: new RegExp(`^${employeeId}$`, 'i') }
            });
        }

        if (!employee) {
            return NextResponse.json({ error: "Employee not found" }, { status: 404 });
        }

        const empMongoId = employee._id;
        const empCode = employee.employeeId;

        const leaveTypes = [
            { code: "Casual", label: "Casual Leave", color: "indigo", icon: "CL" },
            { code: "Sick", label: "Sick Leave", color: "rose", icon: "SL" },
            { code: "Earned", label: "Earned Leave", color: "emerald", icon: "EL" },
            { code: "LWP", label: "Leave Without Pay", color: "amber", icon: "LWP" },
        ];

        // Check if ledger exists; auto-init if not
        const existingLedger = await LeaveLedger.findOne({ employeeId: empMongoId });
        if (!existingLedger) {
            const defaultQuotas = [
                { code: "Casual", days: 12, remarks: "Annual Casual Leave Quota Credit" },
                { code: "Sick", days: 12, remarks: "Annual Sick Leave Quota Credit" },
                { code: "Earned", days: 15, remarks: "Annual Earned Leave Quota Credit" },
            ];
            for (const q of defaultQuotas) {
                await LeaveLedger.create({
                    employeeId: empMongoId,
                    leaveTypeCode: q.code,
                    transactionType: "Accrual",
                    days: q.days,
                    balanceBefore: 0,
                    balanceAfter: q.days,
                    effectiveDate: new Date(),
                    remarks: q.remarks,
                });
            }
        }

        // Compute balance for each leave type
        const balances = {};
        for (const lt of leaveTypes) {
            if (lt.code === "LWP") {
                balances[lt.code] = {
                    code: lt.code,
                    label: lt.label,
                    color: lt.color,
                    icon: lt.icon,
                    entitled: 0,
                    used: 0,
                    remaining: 0,
                    isUnlimited: true,
                };
                continue;
            }

            const latestLedger = await LeaveLedger.findOne({
                employeeId: empMongoId,
                leaveTypeCode: lt.code,
            }).sort({ effectiveDate: -1, createdAt: -1 });

            const accrualEntry = await LeaveLedger.findOne({
                employeeId: empMongoId,
                leaveTypeCode: lt.code,
                transactionType: "Accrual",
            }).sort({ createdAt: 1 });

            const entitled = accrualEntry ? accrualEntry.balanceAfter : 0;
            const remaining = latestLedger ? Math.max(0, latestLedger.balanceAfter) : entitled;
            const used = Math.max(0, entitled - remaining);

            balances[lt.code] = {
                code: lt.code,
                label: lt.label,
                color: lt.color,
                icon: lt.icon,
                entitled,
                used,
                remaining,
                isUnlimited: false,
            };
        }

        return NextResponse.json({
            success: true,
            employeeId: empCode || empMongoId.toString(),
            employeeName: `${employee.personalDetails?.firstName || ""} ${employee.personalDetails?.lastName || ""}`.trim(),
            balances,
            leaveTypes: Object.values(balances),
        });
    } catch (error) {
        console.error("Error in GET /api/payroll/leave-balance:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

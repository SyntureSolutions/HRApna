import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import Attendance from "@/lib/db/models/payroll/Attendance";
import { withAuth } from "@/lib/auth/withAuth";

export async function POST(request) {
    try {
        await dbConnect();
        const body = await request.json();
        const { employeeId, date, status, checkIn, checkOut, notes } = body;

        if (!employeeId || !date) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        const attendanceDate = new Date(date);
        attendanceDate.setHours(0, 0, 0, 0);

        // Calculate hours if present
        let totalHours = 0;
        let overtimeHours = 0;

        if (checkIn && checkOut && status !== "Absent") {
            const inTime = new Date(checkIn);
            const outTime = new Date(checkOut);
            totalHours = (outTime - inTime) / (1000 * 60 * 60);
            
            // Assuming standard 9 hour workday
            if (totalHours > 9) {
                overtimeHours = totalHours - 9;
            }
        }

        // Find existing record for this employee and date
        let record = await Attendance.findOne({
            employee: employeeId,
            date: {
                $gte: attendanceDate,
                $lt: new Date(attendanceDate.getTime() + 24 * 60 * 60 * 1000)
            }
        });

        if (record) {
            record.status = status;
            record.checkIn = checkIn || record.checkIn;
            record.checkOut = checkOut || record.checkOut;
            record.totalHours = totalHours;
            record.overtimeHours = overtimeHours;
            record.notes = notes || record.notes;
            await record.save();
        } else {
            record = await Attendance.create({
                employee: employeeId,
                date: attendanceDate,
                checkIn: checkIn || null,
                checkOut: checkOut || null,
                status,
                totalHours,
                overtimeHours,
                notes
            });
        }

        return NextResponse.json({ success: true, record });

    } catch (error) {
        console.error("Manual attendance error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
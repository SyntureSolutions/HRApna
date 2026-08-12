import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import Employee from '@/lib/db/models/payroll/Employee';
import Attendance from '@/lib/db/models/payroll/Attendance';

export async function GET(request) {
  try {
    await dbConnect();
    console.log("Connected to MongoDB for seeding July attendance");

    // Find Shubham and Sarthak
    const employees = await Employee.find({
      'personalDetails.firstName': { $in: [/^Shubham/i, /^Sarthak/i] }
    });

    if (employees.length === 0) {
      return NextResponse.json({ error: "Could not find Shubham or Sarthak" }, { status: 404 });
    }

    const results = [];

    // July 2026
    const year = 2026;
    const month = 6; // 0-indexed, so 6 = July
    const daysInMonth = 31; // July has 31 days

    for (const employee of employees) {
      const attendanceData = [];
      let presentCount = 0;
      
      for (let i = 1; i <= daysInMonth; i++) {
          const date = new Date(Date.UTC(year, month, i));
          // Let's make weekends "Weekly Off" and weekdays "Present"
          const dayOfWeek = date.getUTCDay(); // 0 is Sunday
          
          let status = 'Absent';
          
          if (dayOfWeek !== 0) { // If not Sunday, mark Present (this is roughly 26-27 days in July)
              status = 'Present';
              presentCount++;
          } else {
              status = 'Weekend';
          }
          
          attendanceData.push({
              employee: employee._id,
              date: date,
              status: status,
              checkIn: status === 'Present' ? new Date(Date.UTC(year, month, i, 9, 0)) : null,
              checkOut: status === 'Present' ? new Date(Date.UTC(year, month, i, 18, 0)) : null,
              workingHours: status === 'Present' ? 9 : 0,
              totalHours: status === 'Present' ? 9 : 0,
              location: 'Office',
              isLate: false
          });
      }

      // Delete existing attendance for this month to avoid duplicates
      await Attendance.deleteMany({
          employee: employee._id,
          date: {
              $gte: new Date(Date.UTC(year, month, 1)),
              $lte: new Date(Date.UTC(year, month, daysInMonth, 23, 59, 59))
          }
      });

      await Attendance.insertMany(attendanceData);
      results.push(`Seeded attendance for ${employee.personalDetails.firstName}: ${presentCount} Present.`);
    }

    return NextResponse.json({ success: true, results });
  } catch (e) {
    console.error("Error:", e.message);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

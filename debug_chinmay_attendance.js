const mongoose = require('mongoose');

async function debugAttendance() {
  const uri = "mongodb+srv://gaikwadsameer422_db_user:vYkPEmN1wMSaEKd9@cluster0.fqf0bni.mongodb.net/?appName=Cluster0";
  try {
    await mongoose.connect(uri);
    
    // First, find Chinmay
    const Employee = require('./src/lib/db/models/payroll/Employee').default;
    const Attendance = require('./src/lib/db/models/payroll/Attendance').default;
    
    const emp = await Employee.findOne({ 'personalDetails.firstName': 'Chinmay' });
    if (!emp) {
      console.log('Employee not found');
      return;
    }
    
    console.log(`Found ${emp.personalDetails.firstName} ${emp.personalDetails.lastName} - ID: ${emp._id}`);
    
    // Find June attendance
    const attendanceRecords = await Attendance.find({
      employee: emp._id,
      date: {
        $gte: new Date(2024, 5, 1), // June 1, 2024
        $lte: new Date(2024, 5, 30) // June 30, 2024
      }
    });
    
    console.log(`Found ${attendanceRecords.length} attendance records for June 2024.`);
    
    let summary = {
      present: 0,
      absent: 0,
      leaveLWP: 0,
      leavePaid: 0,
      holiday: 0,
      weeklyOff: 0
    };
    
    attendanceRecords.forEach(att => {
      console.log(`- ${att.date.toISOString().split('T')[0]}: status=${att.status}, leaveType=${att.leaveType}`);
      if (att.status === "Present") summary.present++;
      else if (att.status === "WeeklyOff") summary.weeklyOff++;
      else if (att.status === "Holiday") summary.holiday++;
      else if (att.status === "Absent") summary.absent++;
      else if (att.status === "Leave") {
        if (att.leaveType === "LWP") summary.leaveLWP++;
        else summary.leavePaid++;
      }
    });
    
    console.log("Summary:", summary);

  } catch (error) {
    console.error(error);
  } finally {
    await mongoose.disconnect();
  }
}

debugAttendance();

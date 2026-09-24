import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import WFHRequest from "@/lib/db/models/payroll/WFHRequest";
import Attendance from "@/lib/db/models/payroll/Attendance";
import Employee from "@/lib/db/models/payroll/Employee";
import User from "@/lib/db/models/User";
import NotificationConfig from "@/lib/db/models/notifications/NotificationConfig";
import { sendPushNotificationByEmail } from "@/lib/utils/pushNotifications";
import { sendEmail } from "@/lib/email/service";
import mongoose from "mongoose";

export async function PUT(request, { params }) {
  try {
    await dbConnect();
    const resolvedParams = await params;
    const { id } = resolvedParams;
    const body = await request.json();
    const { status, rejectionReason, approvedBy } = body;

    if (!['Approved', 'Rejected'].includes(status)) {
      return NextResponse.json(
        { success: false, error: "Invalid status" },
        { status: 400 }
      );
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: "Invalid request ID" },
        { status: 400 }
      );
    }

    const wfhRequest = await WFHRequest.findById(id);
    if (!wfhRequest) {
      return NextResponse.json(
        { success: false, error: "WFH Request not found" },
        { status: 404 }
      );
    }

    wfhRequest.status = status;
    if (status === 'Rejected') {
      wfhRequest.rejectionReason = rejectionReason;
    }
    wfhRequest.approvedBy = approvedBy || null;
    await wfhRequest.save();

    // AUTOMATED FLOW: Automatically mark attendance when approved
    if (status === 'Approved') {
      const startOfDay = new Date(wfhRequest.date);
      startOfDay.setHours(0, 0, 0, 0);
      
      const endOfDay = new Date(wfhRequest.date);
      endOfDay.setHours(23, 59, 59, 999);

      await Attendance.findOneAndUpdate(
        { 
          employee: wfhRequest.employee, 
          date: { $gte: startOfDay, $lte: endOfDay } 
        },
        {
          $set: {
            employee: wfhRequest.employee,
            date: wfhRequest.date,
            status: 'Present',
            dayType: 'Full',
            isWFH: true,
            attendanceMethod: 'WFH',
            // If there's an existing record, we don't want to overwrite its checkIn/checkOut 
            // unless we specifically need to. We just ensure status is Present.
          }
        },
        { upsert: true, new: true }
      );
    }

    // 🔔 NOTIFICATION: Notify Employee
    try {
      const employee = await Employee.findById(wfhRequest.employee);
      if (employee) {
        const employeeUser = await User.findOne({ employeeId: employee.employeeId });
        
        await NotificationConfig.create({
          type: status === 'Approved' ? 'wfh-approval' : 'wfh-rejection',
          title: `WFH Request ${status}`,
          message: `Your Work From Home request for ${new Date(wfhRequest.date).toLocaleDateString()} has been ${status.toLowerCase()}.${status === 'Rejected' && rejectionReason ? ` Reason: ${rejectionReason}` : ''}`,
          priority: status === 'Rejected' ? 'high' : 'medium',
          read: false,
          recipient: employeeUser ? employeeUser._id : undefined,
          employee: employee._id,
          details: { wfhRequestId: wfhRequest._id }
        });

        // Send Web Push Notification
          await sendPushNotificationByEmail(employee.personalDetails.email, {
            title: `WFH Request ${status}`,
            body: `Your Work From Home request for ${new Date(wfhRequest.date).toLocaleDateString()} has been ${status.toLowerCase()}.`,
            url: '/ess'
          });

          // 📧 Email Notification to Employee
          try {
              await sendEmail({
                  to: employee.personalDetails.email,
                  subject: `WFH Request ${status}: ${new Date(wfhRequest.date).toLocaleDateString()}`,
                  html: `
                      <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 8px;">
                          <h2 style="color: ${status === 'Approved' ? '#16a34a' : '#dc2626'}; margin-top: 0;">WFH Request ${status}</h2>
                          <p style="font-size: 16px;">Hi <strong>${employee.personalDetails?.firstName}</strong>,</p>
                          <p>Your Work From Home request for <strong>${new Date(wfhRequest.date).toLocaleDateString()}</strong> has been <strong>${status.toLowerCase()}</strong>.</p>
                          ${status === 'Rejected' && rejectionReason ? `<p style="background-color: #fef2f2; padding: 10px; border-radius: 4px;"><strong>Reason:</strong> ${rejectionReason}</p>` : ''}
                          <p style="color: #64748b; font-size: 14px; margin-top: 20px;">You can view the details in your ESS dashboard.</p>
                      </div>
                  `
              });
          } catch (emailErr) {
              console.error("Failed to send Employee email for WFH status:", emailErr);
          }
        }
    } catch (notifErr) {
      console.error("Error creating notification for WFH status update:", notifErr);
    }

    return NextResponse.json({
      success: true,
      message: `WFH Request ${status} successfully`,
      wfhRequest
    });

  } catch (error) {
    console.error("Error updating WFH request:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

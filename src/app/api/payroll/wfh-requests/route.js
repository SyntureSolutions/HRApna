import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import WFHRequest from "@/lib/db/models/payroll/WFHRequest";
import Employee from "@/lib/db/models/payroll/Employee";
import User from "@/lib/db/models/User";
import NotificationConfig from "@/lib/db/models/notifications/NotificationConfig";
import jwt from "jsonwebtoken";
import { withAuth } from "@/lib/auth/withAuth";
import { sendEmail } from "@/lib/email/service";

export async function POST(request) {
  try {
    await dbConnect();
    const body = await request.json();
    const { employeeId, startDate, endDate, reason } = body;

    if (!employeeId || !startDate || !endDate) {
      return NextResponse.json(
        { success: false, error: "Employee, start date, and end date are required" },
        { status: 400 }
      );
    }

    let employee = null;
    if (employeeId) {
      if (employeeId.length === 24 && /^[0-9a-fA-F]+$/.test(employeeId)) {
        employee = await Employee.findById(employeeId);
      } else {
        employee = await Employee.findOne({ employeeId });
      }
    }

    if (!employee) {
      return NextResponse.json(
        { success: false, error: "Employee not found" },
        { status: 404 }
      );
    }

    let currentDate = new Date(startDate);
    const finalDate = new Date(endDate);
    const createdRequests = [];

    while (currentDate <= finalDate) {
      const dayOfWeek = currentDate.getDay();
      
      // Skip weekends (0 = Sunday, 6 = Saturday)
      if (dayOfWeek !== 0 && dayOfWeek !== 6) {
        const existingRequest = await WFHRequest.findOne({
          employee: employee._id,
          date: new Date(currentDate)
        });

        if (!existingRequest) {
          const wfhRequest = await WFHRequest.create({
            employee: employee._id,
            date: new Date(currentDate),
            reason: reason || "",
            status: 'Pending'
          });
          createdRequests.push(wfhRequest);
        }
      }
      currentDate.setDate(currentDate.getDate() + 1);
    }

    if (createdRequests.length === 0) {
      return NextResponse.json(
        { success: false, error: "No valid working days selected or requests already exist" },
        { status: 400 }
      );
    }

    // 🔔 NOTIFICATION: Notify HR / Org Admin
    try {
      let hrUsers = await User.find({
        role: { $in: ['hr', 'org_admin'] },
        $or: [
            { organization: employee.jobDetails?.organizationId },
            { organization: employee.jobDetails?.organization }
        ]
      });

      let hrEmployees = await Employee.find({
        role: { $in: ['hr', 'org_admin'] },
        'jobDetails.organizationId': employee.jobDetails?.organizationId
      });

      // Fallback: If no HR found with matching org, notify all HRs
      if ((!hrUsers || hrUsers.length === 0) && (!hrEmployees || hrEmployees.length === 0)) {
        hrUsers = await User.find({ role: { $in: ['hr', 'org_admin'] } });
        hrEmployees = await Employee.find({ role: { $in: ['hr', 'org_admin'] } });
      }

      const allHRs = [...(hrUsers || []), ...(hrEmployees || [])];

      if (allHRs.length > 0) {
        const notifications = allHRs.map(hr => ({
            type: 'wfh-request',
            title: 'New WFH Request',
            message: `${employee.personalDetails?.firstName} ${employee.personalDetails?.lastName} has submitted Work From Home requests for ${new Date(startDate).toLocaleDateString()} to ${new Date(endDate).toLocaleDateString()}.`,
            priority: 'medium',
            read: false,
            recipient: hr._id,
            details: { wfhRequestId: createdRequests[0]._id }
        }));
        await NotificationConfig.insertMany(notifications);

        // 📧 Email Notification to HR
        try {
            const hrEmails = allHRs
                .map(u => u.email || u.personalDetails?.email)
                .filter(Boolean);
            
            if (hrEmails.length > 0) {
                await sendEmail({
                    to: hrEmails.join(','),
                    replyTo: employee.personalDetails?.email,
                    subject: `New WFH Request: ${employee.personalDetails?.firstName} ${employee.personalDetails?.lastName}`,
                    html: `
                        <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 8px;">
                            <h2 style="color: #4f46e5; margin-top: 0;">New WFH Request</h2>
                            <p style="font-size: 16px;"><strong>${employee.personalDetails?.firstName} ${employee.personalDetails?.lastName}</strong> has submitted Work From Home request(s).</p>
                            
                            <div style="background-color: #f8fafc; padding: 15px; border-radius: 6px; margin: 20px 0;">
                                <p style="margin: 5px 0;"><strong>Date Range:</strong> ${new Date(startDate).toLocaleDateString()} to ${new Date(endDate).toLocaleDateString()}</p>
                                <p style="margin: 5px 0;"><strong>Reason:</strong> ${reason || 'N/A'}</p>
                                <p style="margin: 5px 0;"><strong>Total Days:</strong> ${createdRequests.length}</p>
                            </div>
                            
                            <p style="color: #64748b; font-size: 14px;">Please log in to the HR Dashboard to review and approve or reject these requests.</p>
                        </div>
                    `
                });
            }
        } catch (emailErr) {
            console.error("Failed to send HR email for WFH:", emailErr);
        }
      }
    } catch (notifErr) {
        console.error("Error creating HR notification for WFH request:", notifErr);
    }

    return NextResponse.json({ success: true, message: "WFH Requests created successfully", data: createdRequests });
  } catch (error) {
    console.error("WFH Request POST Error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

async function getWFHRequests(request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const employeeId = searchParams.get("employeeId");
    
    let filter = {};

    if (employeeId) {
      const employee = await Employee.findOne({ employeeId });
      if (employee) {
        filter.employee = employee._id;
      }
    }

    const session = request.session;
    if (session && ["hr", "admin", "org_admin"].includes(session.role)) {
      if (request.orgId) {
        const orgEmployees = await Employee.find({ "jobDetails.organizationId": request.orgId }).distinct("_id");
        if (filter.employee) {
          // If a specific employee was requested, ensure they belong to this org
          if (!orgEmployees.some(id => id.equals(filter.employee))) {
             filter.employee = null; // Forces empty result if unauthorized
          }
        } else {
          filter.employee = { $in: orgEmployees };
        }
      }
    } else if (session && session.role === "employee") {
      // Employees should only see their own requests if no specific employeeId query logic is built for supervisors
      if (!filter.employee) {
         // Fallback if frontend didn't pass employeeId correctly
         filter.employee = session.id; 
      }
    }

    const wfhRequests = await WFHRequest.find(filter)
      .populate('employee', 'employeeId personalDetails')
      .sort({ date: -1 });

    return NextResponse.json({
      success: true,
      wfhRequests
    });
  } catch (error) {
    console.error("Error fetching WFH requests:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export const GET = withAuth(getWFHRequests);

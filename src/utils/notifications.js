import nodemailer from "nodemailer";

// Configure nodemailer transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: process.env.SMTP_PORT || 587,
    secure: process.env.SMTP_SECURE === 'true' || process.env.SMTP_PORT == 465, // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER, // Your email
      pass: process.env.SMTP_PASS, // Your email password or app password
    },
  });
};

// Send attendance threshold exceeded notification
export async function sendAttendanceThresholdNotification(thresholdData) {
  const { employeeType, subType, organization, currentCount, threshold, date } = thresholdData;

  const transporter = createTransporter();

  const subject = `⚠️ Attendance Threshold Exceeded Alert - ${employeeType}`;

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%); color: white; padding: 30px; border-radius: 10px; text-align: center; margin-bottom: 30px; }
        .content { background: #f8f9fa; padding: 20px; border-radius: 8px; }
        .alert { background: #fff3cd; border: 1px solid #ffeaa7; border-radius: 8px; padding: 15px; margin: 20px 0; }
        .details { background: white; padding: 15px; border-radius: 8px; margin: 15px 0; }
        .footer { text-align: center; margin-top: 30px; padding: 20px; color: #666; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>🚨 Threshold Exceeded Alert</h1>
        <p>Employee Count Limit Reached</p>
      </div>

      <div class="content">
        <div class="alert">
          <h3 style="color: #856404; margin: 0;">⚠️ Action Required</h3>
          <p>The attendance count for <strong>${employeeType}${subType ? ` (${subType})` : ''}</strong> has exceeded the configured threshold.</p>
        </div>

        <div class="details">
          <h3>Details:</h3>
          <ul>
            <li><strong>Employee Type:</strong> ${employeeType}</li>
            ${subType ? `<li><strong>Sub-Type:</strong> ${subType}</li>` : ''}
            <li><strong>Organization:</strong> ${organization}</li>
            <li><strong>Current Count:</strong> ${currentCount}</li>
            <li><strong>Threshold Limit:</strong> ${threshold}</li>
            <li><strong>Date:</strong> ${new Date(date).toLocaleDateString()}</li>
            <li><strong>Exceeded By:</strong> ${currentCount - threshold} employees</li>
          </ul>
        </div>

        <p>Please review the attendance records and take necessary actions to manage the workforce capacity.</p>
      </div>

      <div class="footer">
        <p>This is an automated notification from the Payroll Management System.</p>
        <p>Generated at ${new Date().toLocaleTimeString()}</p>
      </div>
    </body>
    </html>
  `;

  const recipientEmail = process.env.ATTENDANCE_THRESHOLD_EMAIL || process.env.SMTP_USER;

  const mailOptions = {
    from: process.env.SMTP_FROM || `"Payroll System" <${process.env.SMTP_USER}>`,
    to: recipientEmail,
    subject,
    html: htmlContent,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("✅ Attendance threshold notification sent:", info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("❌ Failed to send attendance threshold notification:", error);
    throw error;
  }
}

// Send document reminder notification
export async function sendDocumentReminderNotification(reminderData) {
  const { employee, missingDocuments, reminderDays } = reminderData;

  const transporter = createTransporter();

  const subject = `📄 Document Reminder - ${employee.personalDetails.firstName} ${employee.personalDetails.lastName}`;

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 10px; text-align: center; margin-bottom: 30px; }
        .content { background: #f8f9fa; padding: 20px; border-radius: 8px; }
        .reminder { background: #d1ecf1; border: 1px solid #bee5eb; border-radius: 8px; padding: 15px; margin: 20px 0; }
        .employee-details { background: white; padding: 15px; border-radius: 8px; margin: 15px 0; }
        .document-list { background: #f8f9fa; border-left: 4px solid #667eea; padding: 15px; margin: 15px 0; }
        .footer { text-align: center; margin-top: 30px; padding: 20px; color: #666; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>📋 Document Submission Reminder</h1>
        <p>Pending Documents Notice</p>
      </div>

      <div class="content">
        <div class="reminder">
          <h3 style="color: #0c5460; margin: 0;">⏰ Reminder</h3>
          <p>The following employee has missing required documents. This is a reminder sent after ${reminderDays} days of registration.</p>
        </div>

        <div class="employee-details">
          <h3>Employee Information:</h3>
          <ul>
            <li><strong>Employee ID:</strong> ${employee.employeeId}</li>
            <li><strong>Name:</strong> ${employee.personalDetails.firstName} ${employee.personalDetails.lastName}</li>
            <li><strong>Email:</strong> ${employee.personalDetails.email}</li>
            <li><strong>Phone:</strong> ${employee.personalDetails.phone}</li>
            <li><strong>Date of Joining:</strong> ${new Date(employee.personalDetails.dateOfJoining).toLocaleDateString()}</li>
            <li><strong>Department:</strong> ${employee.jobDetails?.department || 'N/A'}</li>
            <li><strong>Organization:</strong> ${employee.jobDetails?.organizationId?.name || employee.jobDetails?.organization || 'N/A'}</li>
          </ul>
        </div>

        <div class="document-list">
          <h3>Missing Documents:</h3>
          <ul>
            ${missingDocuments.map(doc => `<li><strong>${doc.documentType}</strong></li>`).join('')}
          </ul>
        </div>

        <p>Please ensure that all required documents are submitted as soon as possible to complete the employee's profile and comply with company policies.</p>

        <p>If you have already submitted these documents, please disregard this reminder.</p>
      </div>

      <div class="footer">
        <p>This is an automated reminder from the Payroll Management System.</p>
        <p>Generated at ${new Date().toLocaleTimeString()}</p>
      </div>
    </body>
    </html>
  `;

  const recipientEmail = process.env.DOCUMENT_REMINDER_EMAIL || employee.personalDetails.email || process.env.SMTP_USER;

  const mailOptions = {
    from: process.env.SMTP_FROM || `"Payroll System" <${process.env.SMTP_USER}>`,
    to: recipientEmail,
    subject,
    html: htmlContent,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("✅ Document reminder notification sent:", info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("❌ Failed to send document reminder notification:", error);
    throw error;
  }
}

// Send Organization Admin welcome email
export async function sendOrgAdminWelcomeEmail(email, password, orgName) {
  const transporter = createTransporter();

  const subject = `Welcome to Payroll Management System - ${orgName}`;

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; border-radius: 10px; text-align: center; margin-bottom: 30px; }
        .content { background: #f8f9fa; padding: 20px; border-radius: 8px; }
        .credentials { background: #e0f2fe; border: 1px solid #bae6fd; border-radius: 8px; padding: 15px; margin: 20px 0; }
        .credentials h3 { color: #0369a1; margin-top: 0; }
        .footer { text-align: center; margin-top: 30px; padding: 20px; color: #666; font-size: 14px; }
        .btn { display: inline-block; background-color: #2563eb; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; margin-top: 20px; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>🎉 Welcome to Your New Workspace</h1>
        <p>Organization Registration Successful</p>
      </div>

      <div class="content">
        <p>Hello,</p>
        <p>Your organization <strong>${orgName}</strong> has been successfully created in the Payroll Management System. You have been assigned as the Organization Administrator.</p>

        <div class="credentials">
          <h3>🔐 Your Admin Credentials:</h3>
          <ul>
            <li><strong>Email / Username:</strong> ${email}</li>
            <li><strong>Password:</strong> ${password}</li>
          </ul>
          <p style="font-size: 12px; color: #64748b;">(Please change your password after logging in for the first time)</p>
        </div>

        <p>As the Organization Admin, you can now configure your company's departments, shifts, leave policies, and begin adding your HR team and employees.</p>
        
        <div style="text-align: center;">
          <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/login" class="btn">Log In to Dashboard</a>
        </div>
      </div>

      <div class="footer">
        <p>This is an automated message from the Payroll Management System.</p>
        <p>Generated at ${new Date().toLocaleTimeString()}</p>
      </div>
    </body>
    </html>
  `;

  const mailOptions = {
    from: process.env.SMTP_FROM || `"Payroll System" <${process.env.SMTP_USER}>`,
    to: email,
    subject,
    html: htmlContent,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("✅ Org Admin welcome email sent:", info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("❌ Failed to send Org Admin welcome email:", error);
    // Don't throw, just log so org creation doesn't fail if SMTP is misconfigured
    return { success: false, error: error.message };
  }
}

// Send Employee/User welcome email
export async function sendUserWelcomeEmail(email, name, password, role) {
  const transporter = createTransporter();

  const subject = `Welcome to Payroll Management System - Your Login Credentials`;

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #4f46e5 0%, #3730a3 100%); color: white; padding: 30px; border-radius: 10px; text-align: center; margin-bottom: 30px; }
        .content { background: #f8f9fa; padding: 20px; border-radius: 8px; }
        .credentials { background: #e0f2fe; border: 1px solid #bae6fd; border-radius: 8px; padding: 15px; margin: 20px 0; }
        .credentials h3 { color: #0369a1; margin-top: 0; }
        .footer { text-align: center; margin-top: 30px; padding: 20px; color: #666; font-size: 14px; }
        .btn { display: inline-block; background-color: #2563eb; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; margin-top: 20px; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>🎉 Welcome to the Team!</h1>
        <p>Your Account Has Been Created</p>
      </div>

      <div class="content">
        <p>Hello ${name},</p>
        <p>Your <strong>${role}</strong> account has been successfully created in the Payroll Management System.</p>

        <div class="credentials">
          <h3>🔐 Your Login Credentials:</h3>
          <ul>
            <li><strong>Email:</strong> ${email}</li>
            <li><strong>Password:</strong> ${password}</li>
          </ul>
          <p style="font-size: 12px; color: #64748b;">(Please log in to your dashboard to get started.)</p>
        </div>
        
        <div style="text-align: center;">
          <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/login" class="btn">Log In to Dashboard</a>
        </div>
      </div>

      <div class="footer">
        <p>This is an automated message from the Payroll Management System.</p>
        <p>Generated at ${new Date().toLocaleTimeString()}</p>
      </div>
    </body>
    </html>
  `;

  const mailOptions = {
    from: process.env.SMTP_FROM || `"Payroll System" <${process.env.SMTP_USER}>`,
    to: email,
    subject,
    html: htmlContent,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("✅ User welcome email sent:", info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("❌ Failed to send User welcome email:", error);
    return { success: false, error: error.message };
  }
}


export async function sendOnboardingConfirmationEmail({
  email,
  name,
  officialId,
  designation,
  department,
  dateOfJoining,
  orgName = "WorkAxis",
  salaryBreakdown = {}
}) {
  const transporter = createTransporter();

  const ctc = Number(salaryBreakdown.ctc) || 0;
  const gross = Number(salaryBreakdown.grossSalary) || (ctc ? Math.round(ctc / 12) : 0);
  const basic = Number(salaryBreakdown.basicSalary) || Math.round(gross * 0.5);
  const hra = Number(salaryBreakdown.hra) || Math.round(basic * 0.4);
  const special = Number(salaryBreakdown.specialAllowance) || Math.max(0, gross - (basic + hra));
  const pf = Number(salaryBreakdown.pf) || 0;
  const pt = Number(salaryBreakdown.pt) || 200;
  const totalDeductions = Number(salaryBreakdown.totalDeductions) || (pf + pt);
  const netSalary = Number(salaryBreakdown.netSalary) || Math.max(0, gross - totalDeductions);

  const subject = `🎉 Congratulations ${name}! Your Onboarding is Approved - Welcome to ${orgName}`;

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #1e293b; background-color: #f8fafc; margin: 0; padding: 20px; }
        .card { max-width: 620px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05); }
        .header { background: linear-gradient(135deg, #4f46e5 0%, #3730a3 100%); color: #ffffff; padding: 32px 24px; text-align: center; }
        .header h1 { margin: 0 0 8px 0; font-size: 24px; font-weight: 800; }
        .header p { margin: 0; font-size: 14px; opacity: 0.9; }
        .content { padding: 28px 24px; }
        .salary-table { width: 100%; border-collapse: collapse; margin: 20px 0; font-size: 13px; }
        .salary-table th { background: #f1f5f9; padding: 10px 12px; text-align: left; font-weight: 700; color: #475569; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 2px solid #e2e8f0; }
        .salary-table td { padding: 10px 12px; border-bottom: 1px solid #f1f5f9; color: #334155; }
        .salary-table tr.total-row { background: #eef2ff; font-weight: 700; color: #312e81; }
        .salary-table tr.inhand-row { background: #ecfdf5; font-weight: 800; color: #065f46; font-size: 14px; }
        .btn-box { text-align: center; margin: 28px 0 16px 0; }
        .btn { display: inline-block; background: #4f46e5; color: #ffffff !important; padding: 12px 28px; text-decoration: none; border-radius: 10px; font-weight: 700; font-size: 14px; }
        .footer { text-align: center; padding: 20px 24px; color: #94a3b8; font-size: 12px; border-top: 1px solid #f1f5f9; background: #fafafa; }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="header">
          <h1>🎉 Welcome to the Team!</h1>
          <p>Your self-onboarding verification is complete</p>
        </div>

        <div class="content">
          <p style="font-size: 15px; margin-top: 0;">Dear <strong>${name}</strong>,</p>
          <p style="color: #475569; font-size: 14px;">We are pleased to inform you that HR has verified and approved your onboarding documents. Your official employee profile is now active at <strong>${orgName}</strong>.</p>

          <table style="width: 100%; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 12px; margin: 18px 0; font-size: 13px;">
            <tr>
              <td style="padding: 6px 12px; color: #64748b;">Official Employee ID:</td>
              <td style="padding: 6px 12px; font-weight: 800; color: #4f46e5; font-family: monospace; font-size: 15px;">${officialId}</td>
            </tr>
            <tr>
              <td style="padding: 6px 12px; color: #64748b;">Department:</td>
              <td style="padding: 6px 12px; font-weight: 600; color: #0f172a;">${department}</td>
            </tr>
            <tr>
              <td style="padding: 6px 12px; color: #64748b;">Designation:</td>
              <td style="padding: 6px 12px; font-weight: 600; color: #0f172a;">${designation}</td>
            </tr>
            <tr>
              <td style="padding: 6px 12px; color: #64748b;">Date of Joining:</td>
              <td style="padding: 6px 12px; font-weight: 600; color: #0f172a;">${dateOfJoining ? new Date(dateOfJoining).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'As agreed'}</td>
            </tr>
            <tr>
              <td style="padding: 6px 12px; color: #64748b;">Registered Login Email:</td>
              <td style="padding: 6px 12px; font-weight: 600; color: #0f172a;">${email}</td>
            </tr>
          </table>

          <h3 style="font-size: 15px; font-weight: 800; color: #0f172a; margin: 24px 0 10px 0; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px;">
            💼 Salary Breakdown (As Per Offer Letter)
          </h3>

          <table class="salary-table">
            <thead>
              <tr>
                <th>Component</th>
                <th style="text-align: right;">Monthly (₹)</th>
                <th style="text-align: right;">Annual (₹)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Basic Salary</td>
                <td style="text-align: right;">₹${basic.toLocaleString('en-IN')}</td>
                <td style="text-align: right;">₹${(basic * 12).toLocaleString('en-IN')}</td>
              </tr>
              <tr>
                <td>House Rent Allowance (HRA)</td>
                <td style="text-align: right;">₹${hra.toLocaleString('en-IN')}</td>
                <td style="text-align: right;">₹${(hra * 12).toLocaleString('en-IN')}</td>
              </tr>
              ${special > 0 ? `
              <tr>
                <td>Special / Other Allowance</td>
                <td style="text-align: right;">₹${special.toLocaleString('en-IN')}</td>
                <td style="text-align: right;">₹${(special * 12).toLocaleString('en-IN')}</td>
              </tr>` : ''}
              <tr class="total-row">
                <td><strong>Gross Salary</strong></td>
                <td style="text-align: right;"><strong>₹${gross.toLocaleString('en-IN')}</strong></td>
                <td style="text-align: right;"><strong>₹${(gross * 12).toLocaleString('en-IN')}</strong></td>
              </tr>
              ${pf > 0 ? `
              <tr style="color: #64748b;">
                <td>Less: Provident Fund (PF Employee)</td>
                <td style="text-align: right;">- ₹${pf.toLocaleString('en-IN')}</td>
                <td style="text-align: right;">- ₹${(pf * 12).toLocaleString('en-IN')}</td>
              </tr>` : ''}
              ${pt > 0 ? `
              <tr style="color: #64748b;">
                <td>Less: Professional Tax (PT)</td>
                <td style="text-align: right;">- ₹${pt.toLocaleString('en-IN')}</td>
                <td style="text-align: right;">- ₹${(pt * 12).toLocaleString('en-IN')}</td>
              </tr>` : ''}
              <tr class="inhand-row">
                <td><strong>Net In-Hand Salary (Approx)</strong></td>
                <td style="text-align: right;"><strong>₹${netSalary.toLocaleString('en-IN')}</strong></td>
                <td style="text-align: right;"><strong>₹${(netSalary * 12).toLocaleString('en-IN')}</strong></td>
              </tr>
            </tbody>
          </table>

          ${ctc > 0 ? `<p style="font-size: 13px; color: #475569;"><strong>Total Annual CTC:</strong> ₹${ctc.toLocaleString('en-IN')}</p>` : ''}

          <div class="btn-box">
            <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/login" class="btn">
              Log In to Employee Portal →
            </a>
          </div>

          <p style="font-size: 12px; color: #64748b; text-align: center; margin-top: 12px;">
            Log in with your registered email (<strong>${email}</strong>) and the password you set during self-registration.
          </p>
        </div>

        <div class="footer">
          <p style="margin: 0;">© ${new Date().getFullYear()} ${orgName}. All rights reserved.</p>
          <p style="margin: 4px 0 0 0;">This is an official automated notification from WorkAxis HRMS.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const mailOptions = {
    from: process.env.SMTP_FROM || `"WorkAxis HRMS" <${process.env.SMTP_USER}>`,
    to: email,
    subject,
    html: htmlContent,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("✅ Onboarding confirmation email sent:", info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("❌ Failed to send onboarding confirmation email:", error);
    return { success: false, error: error.message };
  }
}

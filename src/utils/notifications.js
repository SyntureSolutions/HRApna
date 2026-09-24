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
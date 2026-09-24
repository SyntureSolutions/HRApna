/**
 * src/lib/email/sendActivationEmail.js
 *
 * Sends an account activation email with a secure link.
 * Works for: org_admin activation, employee welcome emails, HR/supervisor invites.
 */
import nodemailer from "nodemailer";
import { generateOfferLetterPDF } from "../pdf/generateOfferLetter";

function createTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: parseInt(process.env.SMTP_PORT || "587", 10),
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

/**
 * Send org admin activation email after approval
 */
export async function sendActivationEmail({ to, name, companyName, activationUrl, tempPassword }) {
  const transporter = createTransporter();
  const appName = process.env.NEXT_PUBLIC_APP_NAME || "HRMS Platform";

  await transporter.sendMail({
    from: process.env.SMTP_FROM || `"${appName}" <${process.env.SMTP_USER}>`,
    to,
    subject: `Welcome to ${appName} — Activate your Organization Admin Account`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 12px 12px 0 0;">
          <h1 style="color: white; margin: 0; font-size: 24px;">${appName}</h1>
        </div>
        <div style="background: #f8f9fa; padding: 40px; border-radius: 0 0 12px 12px; border: 1px solid #e9ecef;">
          <h2 style="color: #2d3748; margin-top: 0;">Welcome, ${name}!</h2>
          <p style="color: #4a5568; font-size: 16px; line-height: 1.6;">
            Your organization <strong>${companyName}</strong> has been approved on ${appName}.
            You have been set up as the Organization Administrator.
          </p>
          <p style="color: #4a5568; font-size: 16px; line-height: 1.6;">
            Your temporary password is: <strong style="background: #edf2f7; padding: 4px 8px; border-radius: 4px; letter-spacing: 1px;">${tempPassword || "admin123"}</strong>
          </p>
          <p style="color: #4a5568; font-size: 16px; line-height: 1.6;">
            Click the button below to activate your account and complete the initial organization setup.
            This link expires in <strong>72 hours</strong>. You will be asked to change this temporary password.
          </p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${activationUrl}" 
               style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                      color: white; padding: 14px 32px; text-decoration: none; 
                      border-radius: 8px; font-size: 16px; font-weight: bold; display: inline-block;">
              Activate Account & Setup Organization
            </a>
          </div>
          <p style="color: #718096; font-size: 14px;">
            If the button doesn't work, copy this link:<br/>
            <a href="${activationUrl}" style="color: #667eea; word-break: break-all;">${activationUrl}</a>
          </p>
          <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 30px 0;"/>
          <p style="color: #a0aec0; font-size: 12px; margin: 0;">
            If you did not register for ${appName}, please ignore this email.
          </p>
        </div>
      </div>
    `,
  });
}

/**
 * Send onboarding invitation email to new candidate
 */
export async function sendOnboardingEmail({ to, name, companyName, onboardingUrl }) {
  const transporter = createTransporter();
  const appName = process.env.NEXT_PUBLIC_APP_NAME || "HRMS Platform";

  await transporter.sendMail({
    from: process.env.SMTP_FROM || `"${companyName} HR" <${process.env.SMTP_USER}>`,
    to,
    subject: `Complete your onboarding at ${companyName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%); padding: 30px; border-radius: 12px 12px 0 0;">
          <h1 style="color: white; margin: 0; font-size: 24px;">${companyName}</h1>
          <p style="color: rgba(255,255,255,0.8); margin: 4px 0 0 0;">Employee Onboarding</p>
        </div>
        <div style="background: #f8f9fa; padding: 40px; border-radius: 0 0 12px 12px; border: 1px solid #e9ecef;">
          <h2 style="color: #2d3748; margin-top: 0;">Welcome, ${name}!</h2>
          <p style="color: #4a5568; font-size: 16px; line-height: 1.6;">
            You have been selected to join <strong>${companyName}</strong>. 
            Please complete your onboarding by submitting your personal details and documents.
          </p>
          <p style="color: #4a5568; font-size: 16px;">You will need to submit:</p>
          <ul style="color: #4a5568; line-height: 1.8;">
            <li>PAN Card details</li>
            <li>Aadhaar Card details</li>
            <li>Bank account details</li>
            <li>Permanent address</li>
            <li>Emergency contact information</li>
            <li>Photograph, PAN card, Aadhaar card, and education certificates (uploads)</li>
          </ul>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${onboardingUrl}" 
               style="background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%); 
                      color: white; padding: 14px 32px; text-decoration: none; 
                      border-radius: 8px; font-size: 16px; font-weight: bold; display: inline-block;">
              Complete My Onboarding
            </a>
          </div>
          <p style="color: #718096; font-size: 14px;">
            This link expires in 7 days. Contact HR if you face any issues.
          </p>
        </div>
      </div>
    `,
  });
}

/**
 * Send welcome email with login credentials after HR verification
 */
export async function sendWelcomeEmail({ to, name, employeeId, loginUrl, companyName }) {
  const transporter = createTransporter();
  const appName = process.env.NEXT_PUBLIC_APP_NAME || "HRMS Platform";

  await transporter.sendMail({
    from: process.env.SMTP_FROM || `"${companyName} HR" <${process.env.SMTP_USER}>`,
    to,
    subject: `Your ${companyName} account is ready — Welcome aboard!`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%); padding: 30px; border-radius: 12px 12px 0 0;">
          <h1 style="color: white; margin: 0; font-size: 24px;">${companyName}</h1>
        </div>
        <div style="background: #f8f9fa; padding: 40px; border-radius: 0 0 12px 12px; border: 1px solid #e9ecef;">
          <h2 style="color: #2d3748; margin-top: 0;">Welcome to the team, ${name}!</h2>
          <p style="color: #4a5568; font-size: 16px;">Your HR team has verified your onboarding. Your employee account is now active.</p>
          <div style="background: #eef2ff; border-radius: 8px; padding: 20px; margin: 20px 0;">
            <p style="margin: 0; color: #3730a3; font-weight: bold;">Your Login Details:</p>
            <p style="margin: 8px 0 0 0; color: #4f46e5;">Employee ID: <strong>${employeeId}</strong></p>
            <p style="margin: 4px 0 0 0; color: #718096; font-size: 14px;">Use your Employee ID and Date of Birth to log in for the first time.</p>
          </div>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${loginUrl}" 
               style="background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%); 
                      color: white; padding: 14px 32px; text-decoration: none; 
                      border-radius: 8px; font-size: 16px; font-weight: bold; display: inline-block;">
              Log In to Your Account
            </a>
          </div>
        </div>
      </div>
    `,
  });
}

/**
 * Send HR/Supervisor invitation email
 */
export async function sendUserInviteEmail({ to, name, role, companyName, activationUrl }) {
  const transporter = createTransporter();
  const roleLabel = role === "hr" ? "HR Admin" : "Supervisor";

  await transporter.sendMail({
    from: process.env.SMTP_FROM || `"${companyName}" <${process.env.SMTP_USER}>`,
    to,
    subject: `You have been invited as ${roleLabel} at ${companyName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #1e293b; padding: 30px; border-radius: 12px 12px 0 0;">
          <h1 style="color: white; margin: 0; font-size: 24px;">${companyName}</h1>
        </div>
        <div style="background: #f8f9fa; padding: 40px; border-radius: 0 0 12px 12px; border: 1px solid #e9ecef;">
          <h2 style="color: #2d3748; margin-top: 0;">Hello, ${name}!</h2>
          <p style="color: #4a5568; font-size: 16px; line-height: 1.6;">
            You have been invited to join <strong>${companyName}</strong> as a <strong>${roleLabel}</strong>.
          </p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${activationUrl}" 
               style="background: #1e293b; 
                      color: white; padding: 14px 32px; text-decoration: none; 
                      border-radius: 8px; font-size: 16px; font-weight: bold; display: inline-block;">
              Accept Invitation & Set Password
            </a>
          </div>
          <p style="color: #718096; font-size: 14px;">This link expires in 48 hours.</p>
        </div>
      </div>
    `,
  });
}

/**
 * Send welcome email with username and auto-generated password
 */
export async function sendCredentialsEmail({ to, name, email, password, loginUrl, companyName }) {
  const transporter = createTransporter();
  const appName = process.env.NEXT_PUBLIC_APP_NAME || "HRMS Platform";

  await transporter.sendMail({
    from: process.env.SMTP_FROM || `"${companyName} HR" <${process.env.SMTP_USER}>`,
    to,
    subject: `Your ${companyName} account is ready — Login Credentials`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%); padding: 30px; border-radius: 12px 12px 0 0;">
          <h1 style="color: white; margin: 0; font-size: 24px;">${companyName}</h1>
        </div>
        <div style="background: #f8f9fa; padding: 40px; border-radius: 0 0 12px 12px; border: 1px solid #e9ecef;">
          <h2 style="color: #2d3748; margin-top: 0;">Welcome to the team, ${name}!</h2>
          <p style="color: #4a5568; font-size: 16px;">Your employee account has been created. You can now log in using the credentials below.</p>
          <div style="background: #eef2ff; border-radius: 8px; padding: 20px; margin: 20px 0;">
            <p style="margin: 0; color: #3730a3; font-weight: bold;">Your Login Details:</p>
            <p style="margin: 8px 0 0 0; color: #4f46e5;">Username/Email: <strong>${email}</strong></p>
            <p style="margin: 8px 0 0 0; color: #4f46e5;">Password: <strong>${password}</strong></p>
            <p style="margin: 8px 0 0 0; color: #718096; font-size: 14px;">Please change your password after logging in.</p>
          </div>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${loginUrl}" 
               style="background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%); 
                      color: white; padding: 14px 32px; text-decoration: none; 
                      border-radius: 8px; font-size: 16px; font-weight: bold; display: inline-block;">
              Log In to Your Account
            </a>
          </div>
        </div>
      </div>
    `,
  });
}

/**
 * Send organization verified email (Org Admin welcome)
 */
export async function sendOrgVerifiedEmail({ to, name, companyName, loginUrl }) {
  const transporter = createTransporter();
  const appName = process.env.NEXT_PUBLIC_APP_NAME || "HRMS Platform";

  await transporter.sendMail({
    from: process.env.SMTP_FROM || `"${appName}" <${process.env.SMTP_USER}>`,
    to,
    subject: `Your organization ${companyName} has been approved!`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 30px; border-radius: 12px 12px 0 0;">
          <h1 style="color: white; margin: 0; font-size: 24px;">${appName}</h1>
        </div>
        <div style="background: #f8f9fa; padding: 40px; border-radius: 0 0 12px 12px; border: 1px solid #e9ecef;">
          <h2 style="color: #2d3748; margin-top: 0;">Welcome, ${name}!</h2>
          <p style="color: #4a5568; font-size: 16px; line-height: 1.6;">
            Great news! Your organization <strong>${companyName}</strong> has been successfully verified and approved by our team.
          </p>
          <p style="color: #4a5568; font-size: 16px; line-height: 1.6;">
            Your Organization Admin account is now fully active. You can log in using the email and password you set during registration to begin setting up your employees and running payroll.
          </p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${loginUrl}" 
               style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); 
                      color: white; padding: 14px 32px; text-decoration: none; 
                      border-radius: 8px; font-size: 16px; font-weight: bold; display: inline-block;">
              Log In to Dashboard
            </a>
          </div>
          <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 30px 0;"/>
          <p style="color: #a0aec0; font-size: 12px; margin: 0;">
            If you have any questions, please reply to this email or contact our support team.
          </p>
        </div>
      </div>
    `,
  });
}

/**
 * Send Offer Letter email to candidate
 */
export async function sendOfferEmail({ to, name, companyName, jobTitle, salary }) {
  const transporter = createTransporter();

  const totalCTC = salary?.amount || 0;
  const basic = salary?.breakdown?.basic || 0;
  const hra = salary?.breakdown?.hra || 0;
  const travel = salary?.breakdown?.travelAllowance || 0;
  const other = salary?.breakdown?.otherAllowance || 0;

  // Generate the PDF
  const pdfBuffer = await generateOfferLetterPDF({ name, companyName, jobTitle, salary });

  await transporter.sendMail({
    from: process.env.SMTP_FROM || `"${companyName} HR" <${process.env.SMTP_USER}>`,
    to,
    subject: `Offer of Employment from ${companyName}`,
    attachments: [
      {
        filename: `Offer_Letter_${name.replace(/\s+/g, '_')}.pdf`,
        content: pdfBuffer,
        contentType: 'application/pdf'
      }
    ],
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%); padding: 30px; border-radius: 12px 12px 0 0;">
          <h1 style="color: white; margin: 0; font-size: 24px;">${companyName}</h1>
        </div>
        <div style="background: #f8f9fa; padding: 40px; border-radius: 0 0 12px 12px; border: 1px solid #e9ecef;">
          <h2 style="color: #2d3748; margin-top: 0;">Congratulations, ${name}!</h2>
          <p style="color: #4a5568; font-size: 16px;">We are thrilled to offer you the position of <strong>${jobTitle}</strong> at ${companyName}.</p>
          
          <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; margin: 20px 0;">
            <h3 style="color: #2d3748; margin-top: 0; border-bottom: 1px solid #e2e8f0; padding-bottom: 10px;">Your Compensation Package</h3>
            <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
              <tr>
                <td style="padding: 8px 0; color: #4a5568;">Total CTC:</td>
                <td style="padding: 8px 0; text-align: right; font-weight: bold; color: #2d3748;">₹${totalCTC.toLocaleString('en-IN')}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #718096; font-size: 14px;">Basic Salary:</td>
                <td style="padding: 8px 0; text-align: right; color: #718096; font-size: 14px;">₹${basic.toLocaleString('en-IN')}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #718096; font-size: 14px;">HRA:</td>
                <td style="padding: 8px 0; text-align: right; color: #718096; font-size: 14px;">₹${hra.toLocaleString('en-IN')}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #718096; font-size: 14px;">Travel Allowance:</td>
                <td style="padding: 8px 0; text-align: right; color: #718096; font-size: 14px;">₹${travel.toLocaleString('en-IN')}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #718096; font-size: 14px;">Other Allowances:</td>
                <td style="padding: 8px 0; text-align: right; color: #718096; font-size: 14px;">₹${other.toLocaleString('en-IN')}</td>
              </tr>
            </table>
          </div>

          <div style="background: #eef2ff; border-radius: 8px; padding: 20px; margin: 20px 0;">
            <p style="margin: 0; color: #3730a3;">Please reply to this email to confirm your acceptance of this offer. Once confirmed, our team will guide you through the next steps of your onboarding process.</p>
          </div>
          <p style="color: #718096; font-size: 14px;">We look forward to welcoming you to the team!</p>
        </div>
      </div>
    `,
  });
}

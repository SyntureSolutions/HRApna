const nodemailer = require("nodemailer");

async function testMail() {
  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false,
    auth: {
      user: "gaikwadsameer422@gmail.com",
      pass: "lkdj kbtb fysl gwzi",
    },
  });

  try {
    const info = await transporter.sendMail({
      from: '"Test HR" <gaikwadsameer422@gmail.com>',
      to: "gaikwadsameer422@gmail.com",
      subject: "Test Email from NextJS",
      text: "This is a test email.",
    });
    console.log("Email sent successfully: ", info.messageId);
  } catch (error) {
    console.error("Error sending email: ", error);
  }
}

testMail();

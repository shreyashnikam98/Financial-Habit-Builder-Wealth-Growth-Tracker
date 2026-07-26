const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER) {
    console.log(`[EMULATED EMAIL SENDER] To: ${options.email} | Subject: ${options.subject}`);
    console.log(`[EMULATED EMAIL BODY]:\n${options.message}`);
    return true;
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT || 587,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });

  const mailOptions = {
    from: `"Financial Habit Builder" <${process.env.FROM_EMAIL || 'noreply@finhabit.com'}>`,
    to: options.email,
    subject: options.subject,
    text: options.message,
    html: options.html || `<div style="font-family:sans-serif;padding:20px;">${options.message}</div>`
  };

  await transporter.sendMail(mailOptions);
};

module.exports = sendEmail;

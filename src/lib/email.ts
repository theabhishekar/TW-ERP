// @ts-nocheck
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

export const sendEmail = async (
  to: string,
  subject: string,
  text: string,
  html: string
) => {
  try {
    await transporter.sendMail({
      from: `"T-Works Client Portal" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text,
      html
    });

    console.log(`Email sent to ${to}: ${subject}`);
  } catch (error) {
    console.error(`Failed to send email to ${to}:`, error);
    throw error;
  }
};

// Enhanced email sending with file attachments
export const sendEmailWithAttachments = async (
  to: string,
  subject: string,
  text: string,
  html: string,
  attachments?: Array<{
    filename: string;
    content: Buffer;
    contentType: string;
  }>
) => {
  try {
    console.log(`Email Service: Attempting to send email to ${to}`);
    console.log(`Email Service: Subject: ${subject}`);
    console.log(
      `Email Service: Attachments count: ${attachments?.length || 0}`
    );

    // Verify transporter configuration
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      throw new Error(
        'Email configuration missing: EMAIL_USER or EMAIL_PASS not set'
      );
    }

    const mailOptions = {
      from: `"T-Works Client Portal" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text,
      html,
      attachments: attachments || []
    };

    console.log('Email Service: Sending email...');
    const result = await transporter.sendMail(mailOptions);
    console.log('Email Service: Email sent successfully:', result.messageId);
    console.log(`Email with attachments sent to ${to}: ${subject}`);
  } catch (error) {
    console.error(`Email Service: Failed to send email to ${to}:`, error);

    // Provide more specific error information
    if (error instanceof Error) {
      if (error.message.includes('Invalid login')) {
        throw new Error('Email authentication failed: Invalid credentials');
      } else if (error.message.includes('ECONNREFUSED')) {
        throw new Error(
          'Email server connection refused: Check network and SMTP settings'
        );
      } else if (error.message.includes('EAUTH')) {
        throw new Error(
          'Email authentication error: Check EMAIL_USER and EMAIL_PASS'
        );
      }
    }

    throw error;
  }
};

export const sendOTPEmail = async (
  to: string,
  otp: string,
  type: 'verification' | 'login' | 'reset'
) => {
  const subjects = {
    verification: 'Verify Your Email - T-Works',
    login: 'Login OTP - T-Works',
    reset: 'Reset Your Password - T-Works'
  };

  const titles = {
    verification: 'Verify Your Email',
    login: 'Login Verification',
    reset: 'Reset Your Password'
  };

  const messages = {
    verification: 'Please use the OTP below to verify your email address:',
    login: 'Please use the OTP below to complete your login:',
    reset: 'Please use the OTP below to reset your password:'
  };

  const subject = subjects[type];
  const title = titles[type];
  const message = messages[type];

  const text = `Your OTP for ${title.toLowerCase()} is ${otp}. It is valid for 10 minutes.`;

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700&display=swap');
    body {
      font-family: 'Montserrat', sans-serif;
      background-color: #000000;
      margin: 0;
      padding: 20px;
      line-height: 1.6;
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      background-color: #ffffff;
      border-radius: 8px;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
      overflow: hidden;
    }
    .header {
      background: #000000;
      padding: 40px 20px;
      text-align: center;
    }
    .header h1 {
      color: #ffffff;
      margin: 0;
      font-size: 28px;
      font-weight: 600;
    }
    .content {
      padding: 40px 30px;
    }
    .greeting {
      font-size: 18px;
      color: #1f2937;
      margin-bottom: 20px;
    }
    .message {
      color: #6b7280;
      margin-bottom: 30px;
      font-size: 16px;
    }
    .otp-container {
      background-color: #f3f4f6;
      border: 2px dashed #d1d5db;
      border-radius: 8px;
      padding: 30px;
      text-align: center;
      margin: 30px 0;
    }
    .otp-code {
      font-size: 32px;
      font-weight: 700;
      color: #1f2937;
      letter-spacing: 8px;
      font-family: 'Courier New', monospace;
    }
    .otp-label {
      color: #6b7280;
      font-size: 14px;
      margin-top: 10px;
    }
    .warning {
      background-color: #fef3c7;
      border-left: 4px solid #f59e0b;
      padding: 16px;
      margin: 20px 0;
      border-radius: 4px;
    }
    .warning-text {
      color: #92400e;
      font-size: 14px;
      margin: 0;
    }
    .footer {
      background-color: #f9fafb;
      padding: 30px;
      text-align: center;
      border-top: 1px solid #e5e7eb;
    }
    .footer-text {
      color: #6b7280;
      font-size: 14px;
      margin: 0;
    }
    .brand {
      color: #667eea;
      font-weight: 600;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>T-Works Client Portal</h1>
    </div>

    <div class="content">
      <div class="greeting">Hello,</div>

      <div class="message">
        ${message}
      </div>

      <div class="otp-container">
        <div class="otp-code">${otp}</div>
        <div class="otp-label">One-Time Password</div>
      </div>

      <div class="warning">
        <p class="warning-text">
          <strong>Security Notice:</strong> This OTP is valid for 10 minutes only.
          Never share this code with anyone. If you didn't request this, please ignore this email.
        </p>
      </div>
    </div>

    <div class="footer">
      <p class="footer-text">
        This email was sent by <span class="brand">T-Works Client Portal</span>
        <br>
        If you have any questions, please contact our support team.
      </p>
    </div>
  </div>
</body>
</html>`;

  await sendEmail(to, subject, text, html);
};

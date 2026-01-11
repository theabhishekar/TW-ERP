// @ts-nocheck
export const getCRMUpdateApprovedEmailTemplate = (userName: string) => {
  const subject = 'Profile Update Request Approved - T-Works';

  const text = `Hello ${userName},

Your profile update request has been approved! You can now update your profile information.

Please log in to your account and navigate to your profile section to make the necessary changes.

Best regards,
T-Works Team`;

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
    .success-container {
      background-color: #f0fdf4;
      border: 2px solid #22c55e;
      border-radius: 8px;
      padding: 30px;
      text-align: center;
      margin: 30px 0;
    }
    .success-icon {
      font-size: 48px;
      color: #22c55e;
      margin-bottom: 15px;
    }
    .success-title {
      font-size: 24px;
      font-weight: 600;
      color: #15803d;
      margin-bottom: 10px;
    }
    .success-message {
      color: #166534;
      font-size: 16px;
    }
    .action-info {
      background-color: #eff6ff;
      border-left: 4px solid #3b82f6;
      padding: 16px;
      margin: 20px 0;
      border-radius: 4px;
    }
    .action-text {
      color: #1e40af;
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
      <div class="greeting">Hello ${userName},</div>

      <div class="success-container">
        <div class="success-icon">✅</div>
        <div class="success-title">Request Approved!</div>
        <div class="success-message">Your profile update request has been approved.</div>
      </div>

      <div class="message">
        Great news! You can now update your profile information. Please log in to your account and navigate to your profile section to make the necessary changes.
      </div>

      <div class="action-info">
        <p class="action-text">
          <strong>Next Steps:</strong> Log in to your account and go to your profile page to update your information.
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

  return { subject, text, html };
};

export const getCRMUpdateRejectedEmailTemplate = (
  userName: string,
  rejectionReason: string
) => {
  const subject = 'Profile Update Request Rejected - T-Works';

  const text = `Hello ${userName},

We regret to inform you that your profile update request has been rejected.

Reason for rejection: ${rejectionReason}

If you have any questions or would like to submit a new request, please contact our support team.

Best regards,
T-Works Team`;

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
    .rejection-container {
      background-color: #fef2f2;
      border: 2px solid #ef4444;
      border-radius: 8px;
      padding: 30px;
      text-align: center;
      margin: 30px 0;
    }
    .rejection-icon {
      font-size: 48px;
      color: #ef4444;
      margin-bottom: 15px;
    }
    .rejection-title {
      font-size: 24px;
      font-weight: 600;
      color: #dc2626;
      margin-bottom: 10px;
    }
    .rejection-message {
      color: #991b1b;
      font-size: 16px;
    }
    .reason-container {
      background-color: #fef3c7;
      border-left: 4px solid #f59e0b;
      padding: 16px;
      margin: 20px 0;
      border-radius: 4px;
    }
    .reason-title {
      color: #92400e;
      font-weight: 600;
      font-size: 14px;
      margin-bottom: 8px;
    }
    .reason-text {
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
      <div class="greeting">Hello ${userName},</div>

      <div class="rejection-container">
        <div class="rejection-icon">❌</div>
        <div class="rejection-title">Request Rejected</div>
        <div class="rejection-message">Your profile update request has been rejected.</div>
      </div>

      <div class="reason-container">
        <div class="reason-title">Reason for Rejection:</div>
        <p class="reason-text">${rejectionReason}</p>
      </div>

      <div class="message">
        If you have any questions about this decision or would like to submit a new request with the necessary corrections, please contact our support team.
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

  return { subject, text, html };
};

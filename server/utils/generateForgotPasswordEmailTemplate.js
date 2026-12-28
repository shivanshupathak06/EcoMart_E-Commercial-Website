export const generateEmailTemplate = (resetPasswordUrl) => {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px; background-color: #000; color: #fff;">
      <h2 style="color: #fff; text-align: center; margin-top: 0; margin-bottom: 24px;">
        Reset Your Password
      </h2>

      <p style="font-size: 16px; line-height: 1.5; color: #ccc; margin: 0 0 16px;">
        Dear User,
      </p>

      <p style="font-size: 16px; line-height: 1.5; color: #ccc; margin: 0 0 24px;">
        You requested to reset your password. Please click the button below to proceed:
      </p>

      <div style="text-align: center; margin: 28px 0;">
        <a
          href="${resetPasswordUrl}"
          style="display: inline-block; font-size: 16px; font-weight: bold; color: #000; text-decoration: none; padding: 12px 24px; border: 1px solid #fff; border-radius: 5px; background-color: #fff;"
        >
          Reset Password
        </a>
      </div>

      <p style="font-size: 16px; line-height: 1.5; color: #ccc; margin: 0 0 16px;">
        If you did not request this, please ignore this email. The link will expire in 15 minutes.
      </p>

      <p style="font-size: 16px; line-height: 1.5; color: #ccc; margin: 0 0 12px;">
        If the button above doesn’t work, copy and paste the following URL into your browser:
      </p>

      <p style="font-size: 16px; line-height: 1.5; color: #fff; word-wrap: break-word; margin: 0 0 28px;">
        ${resetPasswordUrl}
      </p>

      <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #222; text-align: center; font-size: 14px; color: #666;">
        <p style="margin: 0 0 10px;">
          Thank you,<br />
          Ecommerce Team
        </p>

        <p style="font-size: 12px; color: #444; margin: 0;">
          This is an automated message. Please do not reply to this email.
        </p>
      </div>
    </div>
  `;
};

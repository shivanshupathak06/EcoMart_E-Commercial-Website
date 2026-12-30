import bcrypt from "bcrypt";
import crypto from "crypto";
import database from "../database/db.js";
import ErrorHandler from "../middlewares/errorMiddleware.js";
import { generateEmailTemplate } from "../utils/generateForgotPasswordEmailTemplate.js";
import { generateResetPasswordToken } from "../utils/generateResetPasswordToken.js";
import { sendEmail } from "../utils/sendEmail.js";

export const registerUser = async (input) => {
  const { name, email, password } = input ?? {};
  if (!name || !email || !password) {
    throw new ErrorHandler("Please provide all required fields.", 400);
  }

  const existingUser = await database.query(
    "SELECT * FROM users WHERE email = $1",
    [email]
  );

  if (existingUser.rows.length > 0) {
    throw new ErrorHandler("User already registered with this email.", 400);
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const result = await database.query(
    "INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING *",
    [name, email, hashedPassword]
  );

  return result.rows[0];
};


export const loginUser = async (input) => {
  const { email, password } = input ?? {};
  if (!email || !password) {
    throw new ErrorHandler("Please provide email and password.", 400);
  }

  const result = await database.query(
    "SELECT * FROM users WHERE email = $1",
    [email]
  );
  const user = result.rows[0];

  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new ErrorHandler("Invalid email or password.", 401);
  }

  return user;
};


export const getCurrentUser = (user) => ({
  success: true,
  user,
});


export const logoutUser = () => ({
  success: true,
  message: "Logged out successfully.",
});

export const forgotPassword = async (input) => {
  const { email, frontendUrl } = input ?? {};
  const result = await database.query(
    "SELECT * FROM users WHERE email = $1",
    [email]
  );
  const user = result.rows[0];

  if (!user) {
    throw new ErrorHandler("User not found with this email.", 404);
  }

  const { hashedToken, resetPasswordExpireTime, resetToken } =
    generateResetPasswordToken();

  await database.query(
    "UPDATE users SET reset_password_token = $1, reset_password_expire = to_timestamp($2) WHERE email = $3",
    [hashedToken, resetPasswordExpireTime / 1000, email]
  );

  const resetPasswordUrl = `${frontendUrl}/password/reset/${resetToken}`;
  const message = generateEmailTemplate(resetPasswordUrl);

  try {
    await sendEmail({
      email: user.email,
      subject: "Ecommerce Password Recovery",
      message,
    });
  } catch (error) {
    await database.query(
      "UPDATE users SET reset_password_token = NULL, reset_password_expire = NULL WHERE email = $1",
      [email]
    );
    throw new ErrorHandler("Email could not be sent.", 500);
  }

  return {
    success: true,
    message: `Email sent to ${user.email} successfully.`,
  };
};

export const resetPassword = async (input) => {
  const { token, password } = input ?? {};
  if (
    typeof token !== "string" ||
    token.length === 0 ||
    typeof password !== "string" ||
    password.length === 0
  ) {
    throw new ErrorHandler("Please provide a reset token and new password.", 400);
  }

  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
  const tokenResult = await database.query(
    "SELECT id FROM users WHERE reset_password_token = $1 AND reset_password_expire > CURRENT_TIMESTAMP LIMIT 1",
    [hashedToken]
  );
  const user = tokenResult.rows[0];

  if (!user) {
    throw new ErrorHandler("Reset password token is invalid or has expired.", 400);
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const result = await database.query(
    "UPDATE users SET password = $1, reset_password_token = NULL, reset_password_expire = NULL WHERE id = $2 AND reset_password_token = $3 AND reset_password_expire > CURRENT_TIMESTAMP RETURNING id",
    [hashedPassword, user.id, hashedToken]
  );

  if (result.rows.length === 0) {
    throw new ErrorHandler("Reset password token is invalid or has expired.", 400);
  }

  return {
    success: true,
    message: "Password reset successfully.",
  };
};

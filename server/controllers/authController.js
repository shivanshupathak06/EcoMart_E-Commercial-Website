import { catchAsyncErrors } from "../middlewares/catchAsyncError.js";
import { getCurrentUser, loginUser, logoutUser, registerUser } from "../services/authService.js";

import { sendToken } from "../utils/jwtToken.js";
import database from "../database/db.js";
import bcrypt from "bcrypt";
import { generateResetPasswordToken } from "../utils/generateResetPasswordToken.js";
import { generateEmailTemplate } from "../utils/generateForgotPasswordEmailTemplate.js";
import { sendEmail } from "../utils/sendEmail.js";
import crypto from "crypto";

export const register = catchAsyncErrors(async (req, res) => {
    const user = await registerUser(req.body);
    sendToken(user, 201, "User regitered successfully", res);
});


export const login = catchAsyncErrors(async (req, res) => {
    const user = await loginUser(req.body);
    sendToken(user, 200, "Logged In.", res);
});


export const getUser = catchAsyncErrors(async (req, res) => {
    res.status(200).json(getCurrentUser(req.user));
});


export const logout = catchAsyncErrors(async (req, res) => {
    const response = logoutUser();
    res
    .status(200)
    .cookie("token", "", {
      expires: new Date(Date.now()),
      httpOnly: true,
    })
    .json(response);
});

export const forgotPassword = catchAsyncErrors(async (req, res, next) => {
  const { email } = req.body;
  const { frontendUrl } = req.query;
  let userResult = await database.query(
    `SELECT * FROM users WHERE email = $1`,
    [email]
  );
  if (userResult.rows.length === 0) {
    return next(new ErrorHandler("User not found with this email.", 404));
  }
  const user = userResult.rows[0];
  const { hashedToken, resetPasswordExpireTime, resetToken } =
    generateResetPasswordToken();

  await database.query(
    `UPDATE users SET reset_password_token = $1, reset_password_expire = to_timestamp($2) WHERE email = $3`,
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
    res.status(200).json({
      success: true,
      message: `Email sent to ${user.email} successfully.`,
    });
  } catch (error) {
    await database.query(
      `UPDATE users SET reset_password_token = NULL, reset_password_expire = NULL WHERE email = $1`,
      [email]
    );
    return next(new ErrorHandler("Email could not be sent.", 500));
  }
});

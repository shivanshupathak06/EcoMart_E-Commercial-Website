import { catchAsyncErrors } from "../middlewares/catchAsyncError.js";
import {
    forgotPassword as forgotPasswordService,
    getCurrentUser,
    loginUser,
    logoutUser,
    registerUser,
    resetPassword as resetPasswordService,
} from "../services/authService.js";

import { sendToken } from "../utils/jwtToken.js";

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

export const forgotPassword = catchAsyncErrors(async (req, res) => {
  const response = await forgotPasswordService({
    email: req.body?.email,
    frontendUrl: req.query.frontendUrl,
  });
  res.status(200).json(response);
});

export const resetPassword = catchAsyncErrors(async (req, res) => {
  const response = await resetPasswordService({
    token: req.params.token,
    password: req.body?.password,
  });
  res.status(200).json(response);
});

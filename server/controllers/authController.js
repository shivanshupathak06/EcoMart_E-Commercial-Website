import { catchAsyncErrors } from "../middlewares/catchAsyncError.js";
import { getCurrentUser, loginUser, logoutUser, registerUser } from "../services/authService.js";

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



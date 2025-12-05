import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs"; // Use bcrypt for password hashing
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import dotenv from "dotenv";
import User from "../models/user.js";

dotenv.config(); 

const SECRET_KEY = process.env.JWTSECRET;
if (!SECRET_KEY) {
  throw new Error("JWTSECRET is not defined in the environment variables.");
}

//  Login User with Secure Authentication
export const login = asyncHandler(async (req, res) => {
  const { userName, password } = req.body;

  const user = await User.findOne({ userName: userName });
  if (!user) {
    throw new ApiError(400, "Invalid userName");
  }

  // Validate password
  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new ApiError(400, "Invalid password");
  }

  // Generate JWT Token with role
  const token = jwt.sign(
    { userName: user.userName, role: user.role, allowedPages: user.allowedPages }, 
    SECRET_KEY, 
    { expiresIn: "24h" }
  );

  // Set Secure Cookie
  res.cookie("authToken", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "Lax",
    maxAge: 24 * 60 * 60 * 1000, // 1 day
  });

  res.status(200).json(new ApiResponse(200, { userName:user.userName, role: user.role, allowedPages: user.allowedPages }, "Login successful"));
});
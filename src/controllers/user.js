import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import User from "../models/user.js";
import bcrypt from "bcrypt";

export const createUser = asyncHandler(async (req, res, next) => {
  try {
    const { userName, password, role, allowedPages } = req.body;
    if (!userName || !password || !role) {
      return next(new ApiError(400, "Username, password, and role are required."));
    }
    const existingUser = await User.findOne({ userName });
    if (existingUser) {
      return next(
        new ApiError(400, "UserName is already taken. Please choose another name.")
      );
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await User.create({
      userName,
      password: hashedPassword,
      role,
      allowedPages: allowedPages || [], 
    });
    return res
      .status(201)
      .json(new ApiResponse(201, newUser, "Account Created Successfully"));
  } catch (error) {
    return next(new ApiError(500, error.message));
  }
});



  
  export const getUsers= asyncHandler(async(req,res,next) => {
    try {
      const users = await User.find();
      return res.status(200).json(new ApiResponse(200, users, "Users fetched Successfully"));
    } catch (error) {
      return next(new ApiError(500, error.message));
    }
  });


  export const updateUser = asyncHandler(async (req, res, next) => {
    try {
      const userId = req.params.userId;
      const data = { ...req.body };
  
      // If password exists but is an empty string, remove it from the data
      if (data.password === "") {
        delete data.password;
      } else if (data.password) {
        data.password = await bcrypt.hash(data.password, 10);
      }
  
      const user = await User.findByIdAndUpdate(userId, data, { new: true });
  
      return res.status(200).json(new ApiResponse(200, user, "User updated successfully"));
    } catch (error) {
      return next(new ApiError(500, error.message));
    }
  });
  

 
  export const deleteUser=asyncHandler(async(req,res,next)=>{
    try {
      const userId=req.params.userId;
      const user=await User.findByIdAndDelete(userId);
      return res.status(200).json(new ApiResponse(200, user, "User deleted Successfully"));
    } catch (error) {
      return next(new ApiError(500, error.message));
    }
  })
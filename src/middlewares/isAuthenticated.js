import jwt from 'jsonwebtoken';
import { asyncHandler } from '../utils/asyncHandler.js';
import dotenv from "dotenv";

dotenv.config();

// Middleware to check if the user is already logged in (token exists and is valid)
export const isAuthenticated = asyncHandler(async (req, res, next) => {
  const token = req.cookies.authToken;
  if (token) {
    try {
      // Verify token
     const decoded= jwt.verify(token, process.env.JWTSECRET);
     const role=decoded.role
     if(role=="admin"){
      return res.redirect('/main');
     }
      // If token is valid, redirect to the main page
      return res.redirect('/sales');
    } catch (error) {
      // If token is invalid or expired, allow them to proceed to login page
      return next();
    }
  } else {
    // If no token exists, allow the user to visit the login page
    return next();
  }
});

export const authorizeRoles = (...allowedPages) => {
  return (req, res, next) => {
    if (!req.user || !req.user.allowedPages) {
      return res.redirect('/permissionNotGranted');
    }

    const hasPermission = req.user.allowedPages.some(page =>
      allowedPages.includes(page)
    );
    if (!hasPermission) {
      return res.redirect('/permissionNotGranted');
    }
    next();
  };
};   

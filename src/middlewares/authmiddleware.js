import jwt from "jsonwebtoken";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import dotenv from "dotenv";

dotenv.config();

const SECRET_KEY = process.env.JWTSECRET;
if (!SECRET_KEY) {
    throw new Error("JWTSECRET is not defined in environment variables.");
}

export const authenticateUser = asyncHandler(async (req, res, next) => {
    try {
        // Extract token from cookies or Authorization header
        const token = req.cookies?.authToken || req.headers.authorization?.split(" ")[1];

        // 🔹 If no token → Redirect to login page
        if (!token) {
            return res.redirect('/');
        }

        try {
            // 🔹 Verify token
            const decoded = jwt.verify(token, SECRET_KEY);
            req.user = decoded;
            next();
        } catch (error) {
            // 🔹 Handle token errors with proper JSON response
            if (error instanceof jwt.TokenExpiredError) {
                return res.status(401).json({ success: false, message: "Unauthorized: Token has expired" });
            } else if (error instanceof jwt.JsonWebTokenError) {
                return res.status(401).json({ success: false, message: "Unauthorized: Invalid token" });
            } else {
                return res.status(500).json({ success: false, message: "Internal Server Error" });
            }
        }
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
});

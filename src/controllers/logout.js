import { asyncHandler } from "../utils/asyncHandler.js";

export const logout = asyncHandler(async (req, res) => {
    res.clearCookie("authToken", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "Lax",
    });

    res.status(200).json({ success: true, message: "Logged out successfully" });
});

import express from "express";
import { createUser,updateUser, getUsers,deleteUser } from "../controllers/user.js";


const router = express.Router();


router.post("/create-user",createUser)
router.get("/get-users",getUsers)
router.put("/update-user/:userId",updateUser)
router.delete("/delete-user/:userId",deleteUser)
export default router;
import express from "express";
import { authenticateUser } from "../middlewares/authmiddleware.js";
import { findPayment, handlePayment } from "../controllers/payment.js";

const router = express.Router();


router.post("/payment",authenticateUser,handlePayment)
router.post("/findPayment",authenticateUser,findPayment)

export default router;
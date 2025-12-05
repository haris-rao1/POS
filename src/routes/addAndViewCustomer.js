import express from "express";
import { addCustomer, deleteCustomer, findCustomer, getAllCustomers, getCustomerStatement } from "../controllers/findCustomer.js";

const router = express.Router();

router.post("/add", addCustomer);
router.get("/all", getAllCustomers);
router.get('/customer/:contact1',findCustomer)
router.get('/statement/:customerName', getCustomerStatement)
router.delete('/delete/:contact1',deleteCustomer)

export default router;

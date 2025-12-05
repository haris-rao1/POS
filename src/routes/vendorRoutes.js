import express from "express";
import { addVendor, deleteVendor, findVendor, getAllVendors, getVendorStatement } from "../controllers/vendor.js";

const router = express.Router();

router.post("/add", addVendor);
router.get("/all", getAllVendors);
router.get('/vendor/:contact1',findVendor)
router.get('/statement/:vendorName', getVendorStatement)
router.delete('/delete/:contact1',deleteVendor)

export default router;
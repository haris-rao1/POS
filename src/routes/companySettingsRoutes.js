import express from "express";
import {
  getCompanySettings,
  upsertCompanySettings,
  deleteCompanySettings,
} from "../controllers/companySettings.js";
import { addProductName,deleteProductName } from "../controllers/productList.js";

const router = express.Router();

// GET /api/company-settings
router.get("/company-settings", getCompanySettings);

// PUT /api/company-settings
router.put("/company-settings", upsertCompanySettings);

// Optional: DELETE all settings (use with care)
router.delete("/company-settings", deleteCompanySettings);


router.post("/items",addProductName)
router.delete("/items/:id",deleteProductName)


export default router;
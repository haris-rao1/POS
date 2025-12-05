import express from "express";

import { authenticateUser } from "../middlewares/authmiddleware.js";
import { deleteRawItemStock, getRawItemSpecificStock, getRawItemStock, updateRawItemStock } from "../controllers/rawMaterial/stockController.js";
import { addNewRawItemPurchase, deleteRawItemPurchase, getRawItemProductNames, getSpecificRawItemPurchase, updateRawItemPurchase } from "../controllers/rawMaterial/rawItemPurchase.js";
import { 
  createProductionTicket, 
  getPendingTickets, 
  getAllTickets, 
  getTicketByNumber, 
  confirmProductionTicket, 
  cancelProductionTicket, 
  deleteProductionTicket 
} from "../controllers/rawMaterial/productionTicketController.js";
import {
  getAllTargetProducts,
  getTargetProductByName,
  addTargetProduct,
  updateTargetProduct,
  deleteTargetProduct
} from "../controllers/rawMaterial/targetProductController.js";
import { getRawMaterialPurchaseReport } from "../controllers/rawMaterial/rawMaterialReports.js";

// create router 
const router = express.Router();

// RESTful routes for purchase management
router.post("/purchase", addNewRawItemPurchase); // Add a new purchase

router.get("/specificPurchase/:purchaseInvoiceNumber", authenticateUser, getSpecificRawItemPurchase);

router.put('/editPurchase/:purchaseInvoiceNumber',updateRawItemPurchase)

router.delete('/deletePurchase/:purchaseInvoiceNumber',authenticateUser,deleteRawItemPurchase)

router.get("/stock",authenticateUser , getRawItemStock);

router.delete("/stock/:productName",authenticateUser , deleteRawItemStock);

router.get("/specificStock/:productName", authenticateUser, getRawItemSpecificStock);

router.put('/updateStock/:productName',updateRawItemStock)

// Production Ticket Routes
router.post("/production-ticket", authenticateUser, createProductionTicket);
router.get("/production-tickets", authenticateUser, getAllTickets);
router.get("/production-tickets/pending", authenticateUser, getPendingTickets);
router.get("/production-ticket/:ticketNumber", authenticateUser, getTicketByNumber);
router.put("/production-ticket/:ticketNumber/confirm", authenticateUser, confirmProductionTicket);
router.put("/production-ticket/:ticketNumber/cancel", authenticateUser, cancelProductionTicket);
router.delete("/production-ticket/:ticketNumber", authenticateUser, deleteProductionTicket);

// //load product names
router.get("/productNames",authenticateUser , getRawItemProductNames);

// Target Product Routes
router.get("/target-products", authenticateUser, getAllTargetProducts);
router.get("/target-product/:productName", authenticateUser, getTargetProductByName);
router.post("/target-product", authenticateUser, addTargetProduct);
router.put("/target-product/:productName", authenticateUser, updateTargetProduct);
router.delete("/target-product/:productName", authenticateUser, deleteTargetProduct);

// router.put('/updateProductName/:id', authenticateUser, updateProductName);

router.get("/reports",authenticateUser , getRawMaterialPurchaseReport); 
export default router;
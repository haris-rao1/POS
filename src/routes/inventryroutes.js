import express from "express";
import { login } from "../controllers/login.js";
import { logout } from "../controllers/logout.js";
import { addNewPurchase, deletePurchase, getSpecificPurchase, updatePurchase } from "../controllers/purchase.js";
import { deleteStock, getStock, getStockByBarcode, updateStock, adjustStockQuantity, getExpireStock } from "../controllers/stokeController.js";
import { holdSale, processSale } from "../controllers/sales.js";
import { processReturnSale, getCustomerUnpaidSales, getSaleForReturn } from "../controllers/returnSaleController.js";
import { authenticateUser } from "../middlewares/authmiddleware.js";
import { getlowStock } from "../controllers/stokeController.js";
import { getProductNames,getBankNames, updateProductName } from "../controllers/productList.js";
import { getSpecificStock } from "../controllers/stokeController.js";
import { generateReport } from "../controllers/reports.js";
import { deleteHoldSale, getSale, retrieveSales, updateSale } from "../controllers/editSales.js";
import { addAccount,getAccounts,deleteAccount, transferMoney, bankStatement } from "../controllers/accountsController.js";
import { deleteSale } from "../controllers/editSales.js";
import { updateBarCode } from "../controllers/stokeController.js";

// create router 
const router = express.Router();

router.post("/auth/login", login);

router.post("/logout", logout);

// RESTful routes for purchase management
router.post("/purchase", addNewPurchase); // Add a new purchase

router.get("/specificPurchase/:id", authenticateUser, getSpecificPurchase);

router.put('/editPurchase/:id',updatePurchase)

router.delete('/deletePurchase/:id',authenticateUser,deletePurchase)


router.post('/sales',authenticateUser ,processSale)

router.post('/holdsale',authenticateUser , holdSale)

router.get('/retrieveSales',authenticateUser , retrieveSales)

router.get('/getSale',authenticateUser ,getSale)

router.delete('/holdSale/:id',authenticateUser ,deleteHoldSale)

router.delete('/deleteSale',authenticateUser,deleteSale)

router.put('/updateSale',authenticateUser ,updateSale)

// Return Sale routes
router.post('/return-sale', authenticateUser, processReturnSale)
router.get('/customer-unpaid-sales/:contact1', authenticateUser, getCustomerUnpaidSales)
router.get('/sale-for-return/:invoiceNumber', authenticateUser, getSaleForReturn)

router.get("/stock",authenticateUser , getStock);

router.delete("/stock/:productName",authenticateUser , deleteStock);

router.put("/stock/:productName", authenticateUser, adjustStockQuantity);

router.get("/specificStock/:productName", authenticateUser, getSpecificStock);

router.get("/barcode/:barcode", authenticateUser, getStockByBarcode);

router.post("/update/barcode", authenticateUser, updateBarCode);

router.put('/updateStock/:productName',updateStock)

router.get("/lowStock",authenticateUser , getlowStock);

router.get("/expireStock/:productName", authenticateUser, getExpireStock);

//load product names
router.get("/productNames",authenticateUser , getProductNames);

router.put('/updateProductName/:id', authenticateUser, updateProductName);

//load bank names
router.get("/bankNames",authenticateUser , getBankNames);

router.get("/reports",authenticateUser , generateReport); 

router.post("/accounts/add",authenticateUser, addAccount);

router.get("/accounts/all",authenticateUser, getAccounts);

router.delete("/accounts/delete",authenticateUser, deleteAccount);

router.post("/transfer-money",authenticateUser,transferMoney)

router.get("/bankstatement",authenticateUser,bankStatement)

export default router; 
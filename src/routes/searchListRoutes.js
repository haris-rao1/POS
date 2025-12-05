import express from 'express';
import { categoriesList, manufacturersList } from '../controllers/searchListController.js';
import { getAllCustomers, getAllVendors } from '../controllers/findCustomer.js';
const router = express.Router();

router.get('/categories', categoriesList);
router.get('/manufacturers', manufacturersList);
router.get("/customers/all",getAllCustomers)
router.get("/vendors/all",getAllVendors)

export default router;  
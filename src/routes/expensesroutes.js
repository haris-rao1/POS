import express from "express";
import {
  addExpenseCategory,
  getExpenseCategories,
  deleteExpenseCategory,
  getExpenseCategoryNames,
  getExpenseSubCategory,
} from "../controllers/expenseCategoryController.js";

import {
  addExpanse,
  deleteExpense,
  getExpenses,
} from "../controllers/expenseController.js";

const router = express.Router();

// --- Expense Category Routes ---
router.post("/expense-category", addExpenseCategory); // Add or update
router.get("/expense-category/all", getExpenseCategories); // Get all categories
router.delete("/expense-category/delete", deleteExpenseCategory); // Delete by name
router.get("/expense-category/names", getExpenseCategoryNames); // Get only names
router.get("/expense-subcategory", getExpenseSubCategory);
// --- Expense Routes ---
router.get("/show", getExpenses);        // Show all expenses
router.post("/add", addExpanse);        // Add expense
router.delete("/delete", deleteExpense); // Delete expense

export default router;
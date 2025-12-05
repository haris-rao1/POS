import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import Expense from "../models/expense.js";
import ExpenseCategory from "../models/expenseCategory.js";

// Add Expense
export const addExpanse = asyncHandler(async (req, res) => {
    const { date, expenseCategory,subCategory, amount, description } = req.body;
    if (!date || !expenseCategory || !amount) {
        throw new ApiError(400, "Date, Expense Category Name, and Amount are required.");
    }
    const category = await ExpenseCategory.findOne({  name:expenseCategory });
    if (!category) {
        throw new ApiError(404, "Expense category not found. Please ensure it's created first.");
    }
    // Create and save the expense
    const expense = new Expense({
        date, 
        expenseCategory,
        subCategory, // renamed key to keep consistent structure
        amount,
        description,
    });
    await expense.save();
    res.status(201).json(new ApiResponse(201, expense, "Expense added successfully"));
});


// Get Expenses
export const getExpenses = asyncHandler(async (req, res) => {
    const { expenseCategory, fromDate, toDate } = req.query;
    let filter = {};
    let dateFilter = {};

    if (fromDate) dateFilter.$gte = new Date(fromDate);
    if (toDate) {
        const endOfDay = new Date(toDate);
        endOfDay.setHours(23, 59, 59, 999);
        dateFilter.$lte = endOfDay;
      }
    if (Object.keys(dateFilter).length > 0) filter.date = dateFilter;

    if (expenseCategory) {
        filter.expenseCategory = { $regex: new RegExp(expenseCategory, "i") };
    }

    const expenses = await Expense.find(filter).sort({ createdAt: -1 });

    if (!expenses || expenses.length === 0) {
        return res.status(404).json(new ApiResponse(404, [], "No expenses found."));
    }

    res.status(200).json(new ApiResponse(200, { expenses }, "Expenses fetched successfully"));
});


// Delete Expense
export const deleteExpense = asyncHandler(async (req, res) => {
    const { id } = req.body;

    if (!id) throw new ApiError(400, "Expense ID is required");

    const expense = await Expense.findByIdAndDelete(id);

    if (!expense) throw new ApiError(404, "Expense not found");

    res.status(200).json(new ApiResponse(200,{}, "Expense deleted and category refunded successfully"));
});

import expenseCategory from "../models/expenseCategory.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// add expense category and subcategory
export const addExpenseCategory = asyncHandler(async (req, res, next) => {
  let { name, subCategory } = req.body;
  name = name?.trim();
  if (!name) {
    return next(new ApiError(400, "Expense category name is required."));
  }
  let existingCategory = await expenseCategory.findOne({ name });
  if (!existingCategory) {
    existingCategory = await expenseCategory.create({
      name,
      subCategory: subCategory ? [subCategory] : [],
    });
  } else {
    if (!Array.isArray(existingCategory.subCategory)) {
      existingCategory.subCategory = [];
    }
    if (subCategory && !existingCategory.subCategory.includes(subCategory)) {
      existingCategory.subCategory.push(subCategory);
      await existingCategory.save();
    }
  }
  res
    .status(201)
    .json(
      new ApiResponse(
        201,
        existingCategory,
        "Expense category added or updated successfully."
      )
    );
});

//  Get all expense categories
export const getExpenseCategories = asyncHandler(async (req, res) => {
  const categories = await expenseCategory.find().sort({ updatedAt: -1 }); 
  res
    .status(200)
    .json(new ApiResponse(200, categories, "All expense categories fetched."));
});

// Delete specific expense category
export const deleteExpenseCategory = asyncHandler(async (req, res, next) => {
  const { name } = req.body;

  if (!name) {
    throw new ApiError(400, "Expense category name is required.");
  }

  const deletedCategory = await expenseCategory.findOneAndDelete({ name });

  if (!deletedCategory) {
    throw new ApiError(404, "Expense category not found.");
  }

  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        deletedCategory,
        "Expense category deleted successfully."
      )
    );
});

//  Get only category names
export const getExpenseCategoryNames = asyncHandler(async (req, res, next) => {
  const categories = await expenseCategory.find({}, "name");

  if (!categories || categories.length === 0) {
    return next(new ApiError(404, "No expense categories found."));
  }

  const names = categories.map((item) => item.name);

  res.json(
    new ApiResponse(
      200,
      { items: names },
      "Expense category names fetched successfully."
    )
  );
});

//  Get only subcategory names
export const getExpenseSubCategory = asyncHandler(async (req, res, next) => {
    const { name } = req.query;
  
    if (!name) {
      return next(new ApiError(400, "Category name is required."));
    }
  
    const category = await expenseCategory.findOne({ name });
  
    if (!category) {
      return next(new ApiError(404, "Expense subCategory not found."));
    }
  
    res.json(new ApiResponse(200, { subCategory: category.subCategory }, "Subcategories fetched."));
  });
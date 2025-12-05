import TargetProduct from "../../models/rawMaterial/targetProduct.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { ApiError } from "../../utils/ApiError.js";

// Get all target products
export const getAllTargetProducts = asyncHandler(async (req, res) => {
  const products = await TargetProduct.find().sort({ productName: 1 });
  res.status(200).json(new ApiResponse(200, products, "Target products fetched successfully"));
});

// Get a specific target product by name
export const getTargetProductByName = asyncHandler(async (req, res, next) => {
  const { productName } = req.params;
  const product = await TargetProduct.findOne({ productName });

  if (!product) {
    return next(new ApiError(404, "Target product not found"));
  }

  res.status(200).json(new ApiResponse(200, product, "Target product fetched successfully"));
});

// Add a new target product
export const addTargetProduct = asyncHandler(async (req, res, next) => {
  const { productName, quantity, primaryUnit, secondaryUnit, conversionRate, totalSubQuantity, costPriceSubUnit } = req.body;

  if (!productName || !primaryUnit) {
    return next(new ApiError(400, "Product name and primary unit are required"));
  }

  // Check if product already exists
  const existing = await TargetProduct.findOne({ productName });
  if (existing) {
    return next(new ApiError(400, "Target product with this name already exists"));
  }

  const product = await TargetProduct.create({
    productName,
    quantity: quantity || 1,
    primaryUnit,
    secondaryUnit: secondaryUnit || "",
    conversionRate: conversionRate || 1,
    totalSubQuantity: totalSubQuantity || 1,
    costPriceSubUnit: costPriceSubUnit || 0,
  });

  res.status(201).json(new ApiResponse(201, product, "Target product added successfully"));
});

// Update a target product
export const updateTargetProduct = asyncHandler(async (req, res, next) => {
  const { productName } = req.params;
  const updateData = req.body;

  const product = await TargetProduct.findOneAndUpdate(
    { productName },
    updateData,
    { new: true, runValidators: true }
  );

  if (!product) {
    return next(new ApiError(404, "Target product not found"));
  }

  res.status(200).json(new ApiResponse(200, product, "Target product updated successfully"));
});

// Delete a target product
export const deleteTargetProduct = asyncHandler(async (req, res, next) => {
  const { productName } = req.params;

  const product = await TargetProduct.findOneAndDelete({ productName });

  if (!product) {
    return next(new ApiError(404, "Target product not found"));
  }

  res.status(200).json(new ApiResponse(200, null, "Target product deleted successfully"));
});

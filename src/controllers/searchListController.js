import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import categoryList from "../models/categoryList.js";
import manufacturerList from "../models/manufacturerList.js";


export const categoriesList = asyncHandler(async (req, res, next) => {
    try {
        const categories = await categoryList.find();
        res.json(new ApiResponse(200, categories, "Category and manufacturer names fetched successfully"));
    } catch (error) {
        return next(new ApiError(500, "Internal Server Error", error));
    }
});


export const manufacturersList = asyncHandler(async (req, res, next) => {
    try {
        const manufacturers = await manufacturerList.find();

        res.json(new ApiResponse(200, manufacturers , "Manufacturer names fetched successfully"));
    } catch (error) {
        return next(new ApiError(500, "Internal Server Error", error));
    }
});
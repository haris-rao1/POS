import productList from "../models/productList.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import categoryList from "../models/categoryList.js";
import Account from "../models/accounts.js";
import manufacturerList from "../models/manufacturerList.js";
import Stock from "../models/stock.js";
import StockHistory from "../models/stockHistory.js";

// Fetch all products and store in array
export const getProductNames = asyncHandler(async (req, res, next) => {
  try {
    // Fetch required fields from productList
    const products = await productList.find(
      {},
      "_id barcode productName urduName primaryUnit secondaryUnit conversionRate category manufacturer totalSubQuantity costPriceSubUnit totalAmount salePrice1SubUnit salePrice2SubUnit salePrice3SubUnit salePrice4SubUnit salePrice5SubUnit reorderLevel"
    );

    if (!products || products.length === 0) {
      return next(new ApiError(404, "No products found"));
    }

    // Map products into a clean object format
    const productData = products.map((item) => ({
      id: item._id,
      barcode: item.barcode || "",
      productName: item.productName || "",
      urduName: item.urduName || "",
      primaryUnit: item.primaryUnit || "",
      secondaryUnit: item.secondaryUnit || "",
      conversionRate: item.conversionRate || 1,
      category: item.category || "",
      manufacturer: item.manufacturer || "",
      totalSubQuantity: item.totalSubQuantity || 0,
      reorderLevel: item.reorderLevel || 0,
      costPriceSubUnit: item.costPriceSubUnit || 0,
      totalAmount: item.totalAmount || 0,
      salePrice1SubUnit: item.salePrice1SubUnit || 0,
      salePrice2SubUnit: item.salePrice2SubUnit || 0,
      salePrice3SubUnit: item.salePrice3SubUnit || 0,
      salePrice4SubUnit: item.salePrice4SubUnit || 0,
      salePrice5SubUnit: item.salePrice5SubUnit || 0,
    }));

    res.json(
      new ApiResponse(
        200,
        { items: productData },
        "Product list fetched successfully"
      )
    );
  } catch (error) {
    return next(new ApiError(500, "Internal Server Error", error));
  }
});

export const addProductName=asyncHandler(async(req,res,next)=>{
  try {
    const { barcode, productName, urduName, primaryUnit, secondaryUnit, conversionRate, category, manufacturer,totalSubQuantity,reorderLevel,costPriceSubUnit,totalAmount, salePrice1SubUnit,salePrice2SubUnit,salePrice3SubUnit,salePrice4SubUnit,salePrice5SubUnit,expiryDate } = req.body;
    
    if (category) {
   await categoryList.findOneAndUpdate(
    { categoryName: category },         // filter
    { categoryName: category },         // update
    { upsert: true, new: true }         // options
  );
}

if (manufacturer) {
  await manufacturerList.findOneAndUpdate(
    { manufacturerName: manufacturer },
    { manufacturerName: manufacturer },
    { upsert: true, new: true }
  );
}
    // Create a new product
    
  const existingProduct = await productList.findOne({ productName })

    if (existingProduct) {
      return res.status(400).json({
        success: false,
        message: `Product "${productName}" already exists.`,
      });
    } 

    // 🆕 2. Create a new product if not found
    const newProduct = await productList.create({
      barcode,
      productName,
      urduName,
      primaryUnit,
      secondaryUnit,
      conversionRate,
      category, 
      manufacturer,
      totalSubQuantity: Number(totalSubQuantity),
      reorderLevel,
      costPriceSubUnit:Number(costPriceSubUnit)/conversionRate,
      totalAmount,
      salePrice1SubUnit: Number(salePrice1SubUnit)/conversionRate,
      salePrice2SubUnit: Number(salePrice2SubUnit)/conversionRate,
      salePrice3SubUnit: Number(salePrice3SubUnit)/conversionRate,
      salePrice4SubUnit: Number(salePrice4SubUnit)/conversionRate,
      salePrice5SubUnit: Number(salePrice5SubUnit)/conversionRate,
    });

    const stock = await Stock.create({
      barcode,
      productName,
      urduName,
      primaryUnit,
      secondaryUnit,
      conversionRate,
      category,
      manufacturer,
      totalSubQuantity: Number(totalSubQuantity),
      reorderLevel,
      costPriceSubUnit:Number(costPriceSubUnit)/conversionRate,
      totalAmount,
      salePrice1SubUnit: Number(salePrice1SubUnit)/conversionRate,
      salePrice2SubUnit: Number(salePrice2SubUnit)/conversionRate,
      salePrice3SubUnit: Number(salePrice3SubUnit)/conversionRate,
      salePrice4SubUnit: Number(salePrice4SubUnit)/conversionRate,
      salePrice5SubUnit: Number(salePrice5SubUnit)/conversionRate,
    });
    
    const stockHistory = new StockHistory({
          productId: stock?._id,
          productName: productName,
          initialQuantity: totalSubQuantity,
          remainingQuantity: totalSubQuantity,
          costPriceSubUnit: costPriceSubUnit,
          primaryUnit: primaryUnit,
          secondaryUnit: secondaryUnit || "",
          conversionRate:conversionRate || 1,
          purchaseDate:  new Date(),
          expiryDate: new Date(expiryDate),
        });
        await stockHistory.save();

    res.status(201).json(new ApiResponse(201, newProduct, "Product added successfully"));
  } catch (error) {
    return next(new ApiError(500, "Internal Server Error", error));
  }
});

export const deleteProductName=asyncHandler(async(req,res,next)=>{
  try {
    const { id } = req.params;
    // Find the product by name and delete it
    const deletedProduct = await productList.findOneAndDelete({ _id: id });

    if (!deletedProduct) {
      return res.status(404).json({
        success: false,
        message: `Product "${deletedProduct.productName}" not found.`,
      });
    }
    await Stock.findOneAndDelete({ productName: deletedProduct.productName });


    res.json(new ApiResponse(200, deletedProduct, "Product deleted successfully"));
  } catch (error) {
    return next(new ApiError(500, "Internal Server Error", error));
  }
});


export const updateProductName=asyncHandler(async(req,res,next)=>{
  try {
    const { id } = req.params;
    const updateData = req.body;
    const updatedProduct = await productList.findOneAndUpdate(
      { _id: id },
      updateData,
      { new: true }
    );
    
    // Update Stock with all the fields
    if (updatedProduct) {
      await Stock.findOneAndUpdate(
        { productName: updateData.productName },
        { 
          $set: {
            primaryUnit: updateData.primaryUnit,
            secondaryUnit: updateData.secondaryUnit,
            conversionRate: updateData.conversionRate,
            costPriceSubUnit: updateData.costPriceSubUnit,
            salePrice1SubUnit: updateData.salePrice1SubUnit,
            salePrice2SubUnit: updateData.salePrice2SubUnit,
            salePrice3SubUnit: updateData.salePrice3SubUnit,
            salePrice4SubUnit: updateData.salePrice4SubUnit,
            salePrice5SubUnit: updateData.salePrice5SubUnit,
            reorderLevel: updateData.reorderLevel,
            barcode: updateData.barcode,
            category: updateData.category,
            manufacturer: updateData.manufacturer,
          }
        },
        { new: true }
      );
    }
    
    res.json(new ApiResponse(200, updatedProduct, "Product updated successfully"));
  } catch (error) {
    return next(new ApiError(500, "Internal Server Error", error));
  }
});


export const getBankNames = asyncHandler(async (req, res, next) => {
    try {
        const bank = await Account.find({}, "name"); // Fetch only the `name` field
        if (!bank || bank.length === 0) {
            return next(new ApiError(404, "No bank found"));
        }

        const names = bank.map(bank => bank.name); // Store names in an array
        res.json(new ApiResponse(200, { items: names }, "Product list fetched successfully"));
    } catch (error) {
        return next(new ApiError(500, "Internal Server Error", error));
    }
});
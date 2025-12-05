
import { asyncHandler } from "../../utils/asyncHandler.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { ApiError } from "../../utils/ApiError.js";
import rawItemProductList from "../../models/rawMaterial/rawItemProductList.js";
import rawItemStock from "../../models/rawMaterial/rawItemStock.js";

// Helper: Format stock as "X [primaryUnit] & Y [secondaryUnit]" if conversionRate > 1
function getReadableStock(item) {
  const total = item.totalSubQuantity || 0;
  const conv = item.conversionRate || 1;
  const primary = item.primaryUnit || '';
  const secondary = item.secondaryUnit || '';
  if (conv > 1 && secondary) {
    const fullUnits = Math.floor(total / conv);
    const subUnits = total % conv;
    let str = `${fullUnits} ${primary}`;
    if (subUnits > 0) str += ` & ${subUnits} ${secondary}`;
    return str;
  } else {
    return `${total} ${primary || 'unit'}`;
  }
}

// Get All Stock Items
export const getRawItemStock = asyncHandler(async (req, res, next) => {
  try {
    const stockItems = await rawItemStock.find();

    // Add a readable stock format for each item
    const formattedStockItems = stockItems.map(item => ({
      productName: item.productName,
      primaryUnit: item.primaryUnit,
      secondaryUnit: item.secondaryUnit,
      conversionRate: item.conversionRate,
      totalSubQuantity: item.totalSubQuantity,
      costPriceSubUnit: item.costPriceSubUnit,
      reorderLevel: item.reorderLevel, 
      readableStock: getReadableStock(item),
      totalCost: (item.costPriceSubUnit || 0) * (item.totalSubQuantity || 0),
    }));

    res.status(200).json(new ApiResponse(200, formattedStockItems, "Stock fetched successfully"));
  } catch (error) {
    next(new ApiError(500, "Failed to fetch stock items"));
  }
});

// Get Specific Stock
export const getRawItemSpecificStock = asyncHandler(async (req, res, next) => {
  const { productName } = req.params;

  try {
    const stockData = await rawItemStock.findOne({ productName });

    if (!stockData) {
      return res.status(404).json(new ApiResponse(404, null, "Item not found"));
    }
    // Format the stock data for a user-friendly output
    const formattedStockData = {
      productName: stockData.productName,
      primaryUnit: stockData.primaryUnit,
      secondaryUnit: stockData.secondaryUnit,
      conversionRate: stockData.conversionRate,
      costPriceSubUnit: stockData.costPriceSubUnit,
      totalSubQuantity: stockData.totalSubQuantity,
      costPriceSubUnit: stockData.costPriceSubUnit,
      salePrice1SubUnit: stockData.salePrice1SubUnit,
      salePrice2SubUnit: stockData.salePrice2SubUnit,
      salePrice3SubUnit: stockData.salePrice3SubUnit,
      salePrice4SubUnit: stockData.salePrice4SubUnit,
      salePrice5SubUnit: stockData.salePrice5SubUnit,
      reorderLevel: stockData.reorderLevel,
      barcode: stockData.barcode,
      readableStock: getReadableStock(stockData)
    };

    res.status(200).json(new ApiResponse(200, formattedStockData, "Stock fetched successfully"));
  } catch (error) {
    next(new ApiError(500, "Failed to fetch stock item"));
  }
});

// Get Stock by Barcode
export const getRawItemStockByBarcode = asyncHandler(async (req, res, next) => {
  const { barcode } = req.params;

  try {
    const stockData = await rawItemStock.findOne({ barcode });

    if (!stockData) {
      return res.status(404).json(new ApiResponse(404, null, "Item not found"));
    }
    const formattedStockData = {
       productName: stockData.productName,
      primaryUnit: stockData.primaryUnit,
      secondaryUnit: stockData.secondaryUnit,
      conversionRate: stockData.conversionRate,
      costPriceSubUnit: stockData.costPriceSubUnit,
      totalSubQuantity: stockData.totalSubQuantity,
      costPriceSubUnit: stockData.costPriceSubUnit,
      salePrice1SubUnit: stockData.salePrice1SubUnit,
      salePrice2SubUnit: stockData.salePrice2SubUnit,
      salePrice3SubUnit: stockData.salePrice3SubUnit,
      salePrice4SubUnit: stockData.salePrice4SubUnit,
      salePrice5SubUnit: stockData.salePrice5SubUnit,
      reorderLevel: stockData.reorderLevel,
      barcode: stockData.barcode,
      readableStock: getReadableStock(stockData)
    };

    res.status(200).json(new ApiResponse(200, formattedStockData, "Stock fetched successfully"));
  } catch (error) {
    next(new ApiError(500, "Failed to fetch stock item"));
  }
});


// update barcode
export const updateRawItemBarCode = asyncHandler(async (req, res, next) => {
  try {
    const { productName, barcode } = req.body;

    if (!productName || !barcode) {
      return res.json({ error: "Product name and barcode required" });
    }

    const updatedProduct = await rawItemStock.findOneAndUpdate(
      { productName: productName },
      { $set: { barcode: barcode } },
      { new: true, upsert: false } // ⬅️ ensures no new doc is created
    );

    if (!updatedProduct) {
      return res.json({ error: "Product not found" });
    }

    res.json({ success: true, product: updatedProduct });
  } catch (err) {
    console.error(err);
    res.json({ error: "Server error" });
  }
});


// Get Low Stocks
export const getRawItemLowStock = asyncHandler(async (req, res) => {
  try {
    const lowStockItems = await rawItemStock.find({ $expr: { $lte: ["$totalSubQuantity", "$reorderLevel"] } });
    if (!lowStockItems || lowStockItems.length === 0) {
      return res
        .status(200)
        .json(new ApiResponse(200, [], "All stock levels are sufficient."));
    }
    const formattedLowStock = lowStockItems.map(item => ({
      productName: item.productName,
      primaryUnit: item.primaryUnit,
      secondaryUnit: item.secondaryUnit,
      conversionRate: item.conversionRate,
      totalSubQuantity: item.totalSubQuantity,
      costPriceSubUnit: item.costPriceSubUnit,
      sellingPriceSubUnit: item.sellingPriceSubUnit,
      reorderLevel: item.reorderLevel,
      barcode: item.barcode,
      readableStock: getReadableStock(item)
    }));
    res
      .status(200)
      .json(
        new ApiResponse(
          200,
          formattedLowStock,
          "Low stock items fetched successfully."
        )
      );
  } catch (error) { 
    throw new ApiError(500, "Failed to fetch stock data");
  }
});

// Update Stock
export const updateRawItemStock = asyncHandler(async (req, res, next) => {
  const { productName } = req.params;
  const updateData = req.body;
  const updateStock = await rawItemStock.findOneAndUpdate(
    { productName: productName },
    updateData,
    { new: true, runValidators: true }
  );
  if (!updateStock) {
    return next(new ApiError(404, "Stock not found"));
  }
  res
    .status(200)
    .json(
      new ApiResponse(200, updateStock, "Stock updated successfully")
    );
});

export const deleteRawItemStock = asyncHandler(async (req, res, next) => {
  const { productName } = req.params;
  const deletedStock = await rawItemStock.findOneAndDelete({ productName: productName });
   await rawItemProductList.findOneAndDelete({ productName: productName });
  if (!deletedStock) {
    return next(new ApiError(404, "Stock not found"));
  }
  res
    .status(200)
    .json(
      new ApiResponse(200, deletedStock, "Stock deleted successfully")
    );
});

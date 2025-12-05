import Stock from "../models/stock.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import productList from "../models/productList.js";
import StockHistory from "../models/stockHistory.js";

// Helper: Format stock as "X [primaryUnit] & Y [secondaryUnit]" if conversionRate > 1
function getReadableStock(item) {

  const total = item.totalSubQuantity || 0;
  const conv = item.conversionRate || 1;
  const primary = item.primaryUnit || '';
  const secondary = item.secondaryUnit || '';

  if (conv > 1 && secondary) {
    const fullUnits = Math.floor(total / conv);
    const subUnits = total % conv;
    
    let parts = [];
    if (fullUnits > 0) parts.push(`${fullUnits} ${primary}`);
    if (subUnits > 0) parts.push(`${subUnits} ${secondary}`);
    
    if (parts.length === 0) return `0 ${secondary}`;
    return parts.join(' & ');
  } else {
    return `${total} ${secondary || 'unit'}`;
  }
}

// Get All Stock Items
export const getStock = asyncHandler(async (req, res, next) => {
  try {
    const stockItems = await Stock.find();

    // Add a readable stock format for each item
    const formattedStockItems = stockItems.map(item => ({
      barcode:item.barcode,
      productName: item.productName,
      primaryUnit: item.primaryUnit,
      secondaryUnit: item.secondaryUnit,
      conversionRate: item.conversionRate,
      totalSubQuantity: item.totalSubQuantity,
      costPriceSubUnit: item.costPriceSubUnit,
      salePrice1SubUnit: item.salePrice1SubUnit,
      salePrice2SubUnit: item.salePrice2SubUnit,
      salePrice3SubUnit: item.salePrice3SubUnit,
      salePrice4SubUnit: item.salePrice4SubUnit,
      salePrice5SubUnit: item.salePrice5SubUnit,
      reorderLevel: item.reorderLevel,
      manufacturer: item.manufacturer,
      category: item.category,
      barcode: item.barcode,
      readableStock: getReadableStock(item),
      totalCost: (item.costPriceSubUnit || 0) * (item.totalSubQuantity || 0),
    }));
    res.status(200).json(new ApiResponse(200, formattedStockItems, "Stock fetched successfully"));
  } catch (error) {
    next(new ApiError(500, "Failed to fetch stock items"));
  }
});

// Get Specific Stock
export const getSpecificStock = asyncHandler(async (req, res, next) => {
  const { productName } = req.params;

  try {
    const stockData = await Stock.findOne({ productName });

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
export const getStockByBarcode = asyncHandler(async (req, res, next) => {
  const { barcode } = req.params;

  try {
    const stockData = await Stock.findOne({ barcode });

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
export const updateBarCode = asyncHandler(async (req, res, next) => {
  try {
    const { productName, barcode } = req.body;

    if (!productName || !barcode) {
      return res.json({ error: "Product name and barcode required" });
    }

    const updatedProduct = await Stock.findOneAndUpdate(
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
export const getlowStock = asyncHandler(async (req, res) => {
  try {
    const lowStockItems = await Stock.find({ $expr: { $lte: ["$totalSubQuantity", "$reorderLevel"] } });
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
export const updateStock = asyncHandler(async (req, res, next) => {
  const { productName } = req.params;
  const updateData = req.body;
  const updateStock = await Stock.findOneAndUpdate(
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

// Adjust Stock Quantity (for +/- buttons on stock page)
export const adjustStockQuantity = asyncHandler(async (req, res, next) => {
  const { productName } = req.params;
  const { totalSubQuantity } = req.body;

  if (totalSubQuantity === undefined || totalSubQuantity === null) {
    return next(new ApiError(400, "totalSubQuantity is required"));
  }

  if (totalSubQuantity < 0) {
    return next(new ApiError(400, "Stock quantity cannot be negative"));
  }

  const updatedStock = await Stock.findOneAndUpdate(
    { productName: productName },
    { $set: { totalSubQuantity: totalSubQuantity } },
    { new: true, runValidators: true }
  );

  if (!updatedStock) {
    return next(new ApiError(404, "Stock not found"));
  }

  res.status(200).json(
    new ApiResponse(200, {
      productName: updatedStock.productName,
      totalSubQuantity: updatedStock.totalSubQuantity,
      readableStock: getReadableStock(updatedStock)
    }, "Stock quantity adjusted successfully")
  );
});






export const deleteStock = asyncHandler(async (req, res, next) => {
  const { productName } = req.params;
  const deletedStock = await Stock.findOneAndDelete({ productName: productName });
   await productList.findOneAndDelete({ productName: productName });
  if (!deletedStock) {
    return next(new ApiError(404, "Stock not found"));
  }
  res
    .status(200)
    .json(
      new ApiResponse(200, deletedStock, "Stock deleted successfully")
    );
});



export const getExpireStock = asyncHandler(async (req, res, next) => {
  try {
    const { productName } = req.params;
    const stockItem = await StockHistory.find({ productName, isExpired: true, remainingQuantity: { $gt: 0 } });
    if (!stockItem || stockItem.length === 0) {
      return res.status(404).json(new ApiResponse(404, null, "No expire Stock"));
    }
    res.status(200).json(new ApiResponse(200, stockItem, "Stock expired successfully"));
  } catch (error) {
    next(new ApiError(500, "Failed to get expire stock item"));
  }
});
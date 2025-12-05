import { asyncHandler } from "../../utils/asyncHandler.js";
import rawItemPurchase from "../../models/rawMaterial/rawItemPurchase.js";
import rawItemStock from "../../models/rawMaterial/rawItemStock.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { ApiError } from "../../utils/ApiError.js";
import rawItemProductList from "../../models/rawMaterial/rawItemProductList.js";
import Vendor from "../../models/vendorDetails.js";

// Helper: Calculate cost price per subunit
function calcCostPriceSubUnit(item) {
  const cost = parseFloat(item.itemAmount) || 0;
  return item.conversionRate && item.conversionRate > 0
    ? cost / item.conversionRate
    : cost;
}


// Helper: Calculate total subquantity
function calcTotalSubQuantity(item) {
  const qty = parseFloat(item.quantity) || 0;
  const conv = parseFloat(item.conversionRate) || 1;
  return qty * conv;
}

export const addNewRawItemPurchase = asyncHandler(async (req, res, next) => {
  try {
    // Multer populates req.body and req.files (for multipart/form-data)
    const {
      supplierName,
      contact1,
      dateOfrawItemPurchase,
      totalPurchaseAmount,
      totalPaidAmount,
    } = req.body;
    // items will be a JSON string if submitted from FormData
    let items = req.body.items;
    if (typeof items === "string") items = JSON.parse(items);

    items = (items || []).filter(item => {
  if (!item) return false; // skip null/undefined
  // skip completely empty objects
  if (Object.keys(item).length === 0) return false;
  // skip objects with all empty string values
  return Object.values(item).some(val => val !== '' && val !== null && val !== undefined);
});

    if (!items || items.length === 0) {
      return next(new ApiError(400, "At least one item is required."));
    }

    let isPaid = Number(totalPaidAmount) >= Number(totalPurchaseAmount);

    // --- Update Stock for Each Item ---
    for (let item of items) {
      const totalSubQuantity = calcTotalSubQuantity(item);
      const costPriceSubUnit = calcCostPriceSubUnit(item);

      const updateFields = {
        $inc: {
          totalSubQuantity: totalSubQuantity,
        },
        $set: {
          primaryUnit: item.primaryUnit,
          secondaryUnit: item.secondaryUnit || "",
          conversionRate: parseFloat(item.conversionRate) || 1,
          costPriceSubUnit: costPriceSubUnit,
          reorderLevel: parseInt(item.reorderLevel) || 10,
        },
      };
      await rawItemStock.findOneAndUpdate(
        { productName: item.productName },
        updateFields,
        { upsert: true, new: true }
      );
    }

    // --- Save Purchase Record ---
    const newPurchase = new rawItemPurchase({
      supplierName,
      contact1,
      dateOfrawItemPurchase,
      items, // now with image URLs
      totalPaidAmount,
      totalPurchaseAmount,
      isPaid
    });
    let a;
if(totalPurchaseAmount>totalPaidAmount){
 a=  await Vendor.findOneAndUpdate(
    { vendorName: supplierName ,contact1: contact1},
    { $inc: { rawItemBalance: totalPurchaseAmount - totalPaidAmount } },
    { upsert: true, new: true }
  );
}

    await newPurchase.save();
    res.status(201).json(
      new ApiResponse(
        201,
        newPurchase,
        "Purchase added, images uploaded, and stock updated successfully."
      )
    );
  } catch (error) {
    return res
      .status(500)
      .json(new ApiError(500, error.message || "Failed to process purchase."));
  }
});

export const getSpecificRawItemPurchase = asyncHandler(async (req, res, next) => {
  const { purchaseInvoiceNumber } = req.params; // Fix variable name

  // Fetch item from the database (use findOne for a single item)
  const purchaseData = await rawItemPurchase.findOne({
    purchaseInvoiceNumber: purchaseInvoiceNumber,
  });
  if (!purchaseData) {
    return res.status(404).json(new ApiResponse(404, null, "Item not found"));
  }

  res
    .status(200)
    .json(new ApiResponse(200, purchaseData, "Stock fetched successfully"));
});

export const updateRawItemPurchase = asyncHandler(async (req, res, next) => {
  try {
    const { purchaseInvoiceNumber } = req.params;
    const updateData = req.body;
    let isPaid = false;
    const existingPurchase = await rawItemPurchase.findOne({ purchaseInvoiceNumber });

    if (!existingPurchase) {
      return next(new ApiError(404, "Purchase record not found"));
    }

    const previousItems = existingPurchase.items;
    const newItems = updateData.items;

    // Update stock for each item
    for (let i = 0; i < newItems.length; i++) {
      const newItem = newItems[i];
      const prevItem = previousItems.find(
        (p) => p.productName === newItem.productName
      );

      // Calculate new and old subquantities
      const newSubQty = (parseFloat(newItem.quantity) || 0) * (parseFloat(newItem.conversionRate) || 1);
      const oldSubQty = prevItem
        ? (parseFloat(prevItem.quantity) || 0) * (parseFloat(prevItem.conversionRate) || 1)
        : 0;
      const qtyDiff = newSubQty - oldSubQty;

      const stockItem = await rawItemStock.findOne({
        productName: newItem.productName,
      });

      if (!stockItem) {
        return next(
          new ApiError(404, `Stock not found for ${newItem.productName}`)
        );
      }

      // Update stock quantity
      if (qtyDiff !== 0) {
        if (stockItem.totalSubQuantity + qtyDiff < 0) {
          return next(
            new ApiError(
              400,
              `Not enough stock for ${newItem.productName} to subtract ${Math.abs(qtyDiff)} units`
            )
          );
        }
        stockItem.totalSubQuantity += qtyDiff;
      }

      // Optionally update other stock fields (cost, selling, units, etc.)
      stockItem.primaryUnit = newItem.primaryUnit;
      stockItem.secondaryUnit = newItem.secondaryUnit || "";
      stockItem.conversionRate = parseFloat(newItem.conversionRate) || 1;
      stockItem.costPriceSubUnit = parseFloat(newItem.itemAmount) / stockItem.conversionRate || 0;
      stockItem.reorderLevel = parseInt(newItem.reorderLevel) || 10;
      await stockItem.save();
    }

    isPaid = Number(updateData.totalPaidAmount) >= Number(updateData.totalPurchaseAmount);
    updateData.isPaid = isPaid;
    const updatedPurchase = await Purchase.findOneAndUpdate(
      { purchaseInvoiceNumber },
      updateData,
      { new: true, runValidators: true }
    );

    res
      .status(200)
      .json(
        new ApiResponse(
          200,
          updatedPurchase,
          "Purchase and stock updated successfully"
        )
      );
  } catch (error) {
    return res
      .status(500)
      .json(
        new ApiError(500, error.message || "Something went wrong during update")
      );
  }
});


export const deleteRawItemPurchase = asyncHandler(async (req, res, next) => {
  try {
    const { purchaseInvoiceNumber } = req.params;
    const deletedPurchase = await rawItemPurchase.findOneAndDelete({ purchaseInvoiceNumber });
    if (!deletedPurchase) {
      return next(new ApiError(404, "Purchase record not found"));
    }
    const items = deletedPurchase.items;

    // Revert stock quantities
    for (const item of items) {
      const stockItem = await rawItemStock.findOne({ productName: item.productName });
      if (stockItem) {
        stockItem.totalSubQuantity -= Number(item.quantity * item.conversionRate);
        if (stockItem.totalSubQuantity < 0) {
          stockItem.totalSubQuantity = 0; // Prevent negative stock
        }
        await stockItem.save();
      }
    }
    res.status(200).json(new ApiResponse(200, null, "Purchase deleted successfully"));
  } catch (error) {
    return next(new ApiError(500, error.message || "Something went wrong during deletion"));
  }
});

export const getRawItemProductNames = asyncHandler(async (req, res, next) => {
  try {
    // Fetch required fields from productList
    const products = await rawItemProductList.find(
      {},
      "productName primaryUnit secondaryUnit conversionRate"
    );

    if (!products || products.length === 0) {
      return next(new ApiError(404, "No products found"));
    }

    // Map products into a clean object format
    const productData = products.map((item) => ({
      productName: item.productName,
      primaryUnit: item.primaryUnit,
      secondaryUnit: item.secondaryUnit || "",
      conversionRate: item.conversionRate || 1,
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

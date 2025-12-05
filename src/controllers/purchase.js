import { asyncHandler } from "../utils/asyncHandler.js";
import Purchase from "../models/purchase.js";
import Stock from "../models/stock.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { nanoid } from "nanoid";
import Vendor from "../models/vendorDetails.js";
import Account from "../models/accounts.js";
import BankStatement from "../models/bankStatement.js";
import StockHistory from "../models/stockHistory.js";

export const addNewPurchase = asyncHandler(async (req, res, next) => {
  try {
    const {
      supplierName,
      contact1,
      purchaseInvoiceNumber,
      dateOfPurchase,
      totalPurchaseAmount,
      totalPaidAmount,
      bankName,
    } = req.body;

    let items = req.body.items;
    let account;
    let paymentMethod = [];
    
    items = (items || []).filter((item) => {
      if (! item) return false;
      if (Object.keys(item). length === 0) return false;
      return Object.values(item).some(
        (val) => val !== "" && val !== null && val !== undefined
      );
    });

    if (! items || items.length === 0) {
      return next(new ApiError(400, "At least one item is required. "));
    }

    if (bankName && totalPaidAmount > 0) {
      account = await Account.findOne({ name: bankName });
      if (!account) {
        return next(new ApiError(400, "Selected bank account does not exist."));
      }
      if (totalPaidAmount > account.totalAmount) {
        return next(
          new ApiError(400, "Insufficient funds in the selected bank account.")
        );
      }
    }

    let isPaid = Number(totalPaidAmount) >= Number(totalPurchaseAmount);
    if( totalPaidAmount > 0 && bankName ) {
    paymentMethod. push({
      totalAmount: totalPaidAmount,
      date: new Date(),
      bankName,
    });
  }
    // --- Update Stock for Each Item (Weighted Avg Cost Price Included) ---
    for (let item of items) {
      const totalSubQuantity = item.quantity * (item.conversionRate || 1) ;
      const piece=Number(item.piece || 0) 
      const costPriceSubUnit = item.itemAmount / (item.conversionRate || 1);

      const salePrice1SubUnit =
        item.salePrice1SubUnit / (item.conversionRate || 1) || 0;
      const salePrice2SubUnit =
        item.salePrice2SubUnit / (item.conversionRate || 1) || 0;
      const salePrice3SubUnit =
        item.salePrice3SubUnit / (item.conversionRate || 1) || 0;
      const salePrice4SubUnit =
        item.salePrice4SubUnit / (item.conversionRate || 1) || 0;
      const salePrice5SubUnit =
        item.salePrice5SubUnit / (item.conversionRate || 1) || 0;

      // Fetch existing stock for weighted average calculation
      const existingStock = await Stock.findOne({
        productName: item.productName,
      });

      let newAverageCostPrice = costPriceSubUnit;

      if (existingStock) {
        const oldQty = Number(existingStock.totalSubQuantity) || 0;
        const oldRate = Number(existingStock.costPriceSubUnit) || 0;

        const newQty = totalSubQuantity;
        const newRate = costPriceSubUnit;

        const totalOldValue = oldQty * oldRate;
        const totalNewValue = newQty * newRate;

        newAverageCostPrice =
          (totalOldValue + totalNewValue) / (oldQty + newQty);
      }

      const updateFields = {
        $inc: {
          totalSubQuantity: totalSubQuantity + piece,
        },
        $set: {
          primaryUnit: item.primaryUnit,
          secondaryUnit: item. secondaryUnit || "",
          conversionRate: parseFloat(item.conversionRate) || 1,
          costPriceSubUnit: Math.ceil(newAverageCostPrice),
          salePrice1SubUnit,
          salePrice2SubUnit,
          salePrice3SubUnit,
          salePrice4SubUnit,
          salePrice5SubUnit,
          reorderLevel: parseInt(item.reorderLevel) || 10,
        },
        $setOnInsert: {
          barcode: "P-" + nanoid(8),
        },
      };

      await Stock.findOneAndUpdate(
        { productName: item.productName },
        updateFields,
        { upsert: true, new: true }
      );
    }

    // --- Save Purchase Record ---
    const newPurchase = new Purchase({
      purchaseInvoiceNumber,
      supplierName,
      contact1,
      dateOfPurchase,
      items,
      totalPurchaseAmount,
      totalPaidAmount,
      isPaid,
      paymentMethod,
    });

    await newPurchase.save();

    //  NEW: Add Stock History for each item (for expiry tracking & FIFO)
    for (let item of items) {
      // Only add to stock history if expiry date is provided
      if (item.expiryDate) {
        const totalSubQuantity = item.quantity * (item.conversionRate || 1);
        const costPriceSubUnit = item. itemAmount / (item.conversionRate || 1);

        // Get the stock document for productId
        const stock = await Stock.findOne({ productName: item. productName });

        const stockHistory = new StockHistory({
          productId: stock?._id,
          productName: item.productName,
          purchaseId: newPurchase._id,
          purchaseInvoiceNumber: newPurchase.purchaseInvoiceNumber,
          initialQuantity: totalSubQuantity,
          remainingQuantity: totalSubQuantity,
          costPriceSubUnit: costPriceSubUnit,
          primaryUnit: item.primaryUnit,
          secondaryUnit: item. secondaryUnit || "",
          conversionRate: parseFloat(item.conversionRate) || 1,
          purchaseDate: dateOfPurchase || new Date(),
          expiryDate: new Date(item.expiryDate),
          supplierName: supplierName,
        });
        await stockHistory.save();
      }
    }

    if (newPurchase.supplierName && newPurchase.contact1) {
      if (!isPaid) {
        await Vendor.findOneAndUpdate(
          { vendorName: supplierName, contact1 },
          {
            $inc: {
              balance: Number(totalPurchaseAmount) - Number(totalPaidAmount),
            },
          },
          { upsert: true }
        );
      }
    }
    
    if (account) {
      account. totalAmount -= Number(totalPaidAmount);
if(totalPaidAmount > 0){ 
      await BankStatement.create({
        bankName,
        transactionType: "withdrawal",
        amount: totalPaidAmount,
        balanceAfterTransaction: account.totalAmount,
        referenceModel: "Purchase",
        name: newPurchase.supplierName,
        date: new Date(),
      });
      await account.save();
    }
  }
    res
      . status(201)
      .json(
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

export const getSpecificPurchase = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  // Fetch item from the database
  const purchaseData = await Purchase.findById(id);
  if (!purchaseData) {
    return res.status(404).json(new ApiResponse(404, null, "Item not found"));
  }

  res
    .status(200)
    .json(new ApiResponse(200, purchaseData, "Stock fetched successfully"));
});

export const updatePurchase = asyncHandler(async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    let isPaid = false;
    
    const existingPurchase = await Purchase.findById(id);
    
    if (!existingPurchase) {
      return next(new ApiError(404, "Purchase record not found"));
    }

    if (existingPurchase.supplierName && existingPurchase.contact1) {
      if (existingPurchase.totalPaidAmount != updateData.totalPaidAmount) {
        await Vendor.findOneAndUpdate(
          {
            vendorName: existingPurchase.supplierName,
            contact1: existingPurchase.contact1,
          },
          {
            $inc: {
              balance:
                Number(updateData.totalPurchaseAmount) -
                Number(updateData.totalPaidAmount) -
                (Number(existingPurchase.totalPurchaseAmount) -
                  Number(existingPurchase.totalPaidAmount)),
            },
          },
          { upsert: true }
        );
      }
    }

    const previousItems = existingPurchase.items;
    const newItems = updateData.items;

    // Update stock for each item
    for (let i = 0; i < newItems.length; i++) {
      const newItem = newItems[i];
      const prevItem = previousItems.find(
        (p) => p.productName === newItem.productName
      );

      // Calculate new and old subquantities (including piece)
      const newpiece = Number(newItem.piece) || 0;
      const oldpiece = prevItem ? (Number(prevItem.piece) || 0) : 0;
      
      const newSubQty =
        (parseFloat(newItem.quantity) || 0) *
        (parseFloat(newItem.conversionRate) || 1) + newpiece;
      const oldSubQty = prevItem
        ? (parseFloat(prevItem.quantity) || 0) *
          (parseFloat(prevItem.conversionRate) || 1) + oldpiece
        : 0;
      const qtyDiff = newSubQty - oldSubQty;

      const stockItem = await Stock.findOne({
        productName: newItem.productName,
      });

      if (!stockItem) {
        return next(
          new ApiError(404, `Stock not found for ${newItem.productName}`)
        );
      }

      let newCostPrice = calculateAverageCost(
        stockItem.totalSubQuantity,
        stockItem.costPriceSubUnit,
        newSubQty,
        Number(newItem.itemAmount) / (Number(newItem.conversionRate) || 1)
      );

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

        stockItem.costPriceSubUnit =
          Math.ceil(Number(newItem.itemAmount) / (Number(newItem.conversionRate) || 1)) || 0;
        stockItem.salePrice1SubUnit =
          Math.ceil(Number(newItem.salePrice1SubUnit) / (Number(newItem.conversionRate) || 1)) || 0;
        stockItem.salePrice2SubUnit =
          Math.ceil(Number(newItem.salePrice2SubUnit) / (Number(newItem.conversionRate) || 1)) || 0;
        stockItem.salePrice3SubUnit =
          Math.ceil(Number(newItem.salePrice3SubUnit) / (Number(newItem.conversionRate) || 1)) || 0;
        stockItem.salePrice4SubUnit =
          Math.ceil(Number(newItem.salePrice4SubUnit) / (Number(newItem.conversionRate) || 1)) || 0;
        stockItem.salePrice5SubUnit =
          Math.ceil(Number(newItem.salePrice5SubUnit) / (Number(newItem.conversionRate) || 1)) || 0;

        stockItem.costPriceSubUnit = Math.ceil(newCostPrice);

        stockItem.reorderLevel = parseInt(newItem.reorderLevel) || 10;
      } 
      await stockItem.save();

      // Update Stock History
      const costPriceSubUnit = Number(newItem.itemAmount) / (Number(newItem.conversionRate) || 1);

      // Find existing stock history for this purchase and product
      const existingStockHistory = await StockHistory.findOne({
        purchaseId: existingPurchase._id,
        productName: newItem.productName,
      });

      if (existingStockHistory) {
        // Calculate how much was already sold
        const alreadySold = existingStockHistory.initialQuantity - existingStockHistory.remainingQuantity;

        // Update existing stock history
        existingStockHistory.initialQuantity = newSubQty;
        existingStockHistory.remainingQuantity = Math.max(0, newSubQty - alreadySold);
        existingStockHistory.soldQuantity = alreadySold;
        existingStockHistory.costPriceSubUnit = costPriceSubUnit;
        existingStockHistory.primaryUnit = newItem.primaryUnit || "";
        existingStockHistory.secondaryUnit = newItem.secondaryUnit || "";
        existingStockHistory.conversionRate = parseFloat(newItem.conversionRate) || 1;
        
        // Update expiry date if provided
        if (newItem.expiryDate) {
          existingStockHistory.expiryDate = new Date(newItem.expiryDate);
        }
        
        // Update supplier if changed
        if (updateData.supplierName) {
          existingStockHistory.supplierName = updateData.supplierName;
        }

        await existingStockHistory.save();
      } else if (newItem.expiryDate) {
        // No existing stock history but expiry date provided - create new
        const newStockHistory = new StockHistory({
          productId: stockItem._id,
          productName: newItem.productName,
          purchaseId: existingPurchase._id,
          purchaseInvoiceNumber: existingPurchase.purchaseInvoiceNumber,
          initialQuantity: newSubQty,
          remainingQuantity: newSubQty,
          costPriceSubUnit: costPriceSubUnit,
          primaryUnit: newItem.primaryUnit || "",
          secondaryUnit: newItem.secondaryUnit || "",
          conversionRate: parseFloat(newItem.conversionRate) || 1,
          purchaseDate: updateData.dateOfPurchase || existingPurchase.dateOfPurchase || new Date(),
          expiryDate: new Date(newItem.expiryDate),
          supplierName: updateData.supplierName || existingPurchase.supplierName,
        });

        await newStockHistory.save();
      }
    }

    // Handle removed items - delete their stock history
    for (let prevItem of previousItems) {
      const stillExists = newItems.find(
        (n) => n.productName === prevItem.productName
      );

      if (!stillExists) {
        // Item was removed from purchase
        const stockHistoryToDelete = await StockHistory.findOne({
          purchaseId: existingPurchase._id,
          productName: prevItem.productName,
        });

        if (stockHistoryToDelete) {
          // Only delete if nothing was sold from this batch
          if (stockHistoryToDelete.soldQuantity === 0) {
            await StockHistory.findByIdAndDelete(stockHistoryToDelete._id);
          } else {
            // If something was sold, just mark remaining as 0
            stockHistoryToDelete.remainingQuantity = 0;
            await stockHistoryToDelete.save();
          }
        }

        // Also update main stock (subtract the removed quantity including piece)
        const oldpiece = Number(prevItem.piece) || 0;
        const oldSubQty =
          (parseFloat(prevItem.quantity) || 0) *
          (parseFloat(prevItem.conversionRate) || 1) + oldpiece;

        await Stock.findOneAndUpdate(
          { productName: prevItem.productName },
          { $inc: { totalSubQuantity: -oldSubQty } }
        );
      }
    }

    isPaid =
      Number(updateData.totalPaidAmount) >=
      Number(updateData.totalPurchaseAmount);
    updateData.isPaid = isPaid;
    
    const updatedPurchase = await Purchase.findOneAndUpdate(
      { _id:id },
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
    return next(
      new ApiError(500, error.message || "Something went wrong during update")
    );
  }
});

function calculateAverageCost(oldQty, oldCost, newQty, newCost) {
  if (oldQty + newQty === 0) return 0;
  return (oldQty * oldCost + newQty * newCost) / (oldQty + newQty);
}

export const deletePurchase = asyncHandler(async (req, res, next) => {
  try {
    const { id } = req.params;
    
    // First find the purchase (don't delete yet - we need the _id)
    const purchaseToDelete = await Purchase.findById(id);
    
    if (!purchaseToDelete) {
      return next(new ApiError(404, "Purchase record not found"));
    }

    // Check if any stock from this purchase was sold
    const stockHistories = await StockHistory.find({
      purchaseId: purchaseToDelete._id,
    });

    // Calculate total sold from this purchase
    let totalSoldFromPurchase = 0;
    for (let history of stockHistories) {
      totalSoldFromPurchase += history.soldQuantity || 0;
    }

    // Prevent deletion if items were sold
    if (totalSoldFromPurchase > 0) {
      return next(
        new ApiError(
          400,
          `Cannot delete purchase. ${totalSoldFromPurchase} items from this purchase have been sold.`
        )
      );
    }

    // Update vendor balance
    if (purchaseToDelete.supplierName && purchaseToDelete.contact1) {
      await Vendor.findOneAndUpdate(
        {
          vendorName: purchaseToDelete.supplierName,
          contact1: purchaseToDelete.contact1,
        },
        {
          $inc: {
            balance: -(
              Number(purchaseToDelete.totalPurchaseAmount) -
              Number(purchaseToDelete.totalPaidAmount)
            ),
          },
        },
        { upsert: true }
      );
    }

    const items = purchaseToDelete.items;

    // Revert stock quantities
    for (const item of items) {
      const stockItem = await Stock.findOne({ productName: item.productName });
      if (stockItem) {
        // Check stock history first
        const stockHistory = await StockHistory.findOne({
          purchaseId: purchaseToDelete._id,
          productName: item.productName,
        });

        let quantityToSubtract;
        
        if (stockHistory) {
          // Only subtract what's remaining (not what was sold)
          quantityToSubtract = stockHistory.remainingQuantity;
        } else {
          // Fallback to original calculation if no stock history (including piece)
          const piece = Number(item.piece) || 0;
          quantityToSubtract = Number(item.quantity) * Number(item.conversionRate || 1) + piece;
        }

        stockItem.totalSubQuantity -= quantityToSubtract;
        
        if (stockItem.totalSubQuantity < 0) {
          stockItem.totalSubQuantity = 0; // Prevent negative stock
        }
        await stockItem.save();
      }
    }

    // Delete all stock history entries for this purchase
    await StockHistory.deleteMany({
      purchaseId: purchaseToDelete._id,
    });

    // Handle bank refunds
    if (
      purchaseToDelete.paymentMethod &&
      Array.isArray(purchaseToDelete.paymentMethod)
    ) {
      for (const payment of purchaseToDelete.paymentMethod) {
        const account = await Account.findOne({ name: payment.bankName });

        if (account) {
          account.totalAmount += Number(payment.totalAmount);
          await account.save();

          const bankStatement = new BankStatement({
            bankName: payment.bankName,
            transactionType: "purchaseRefund",
            amount: payment.totalAmount,
            balanceAfterTransaction: account.totalAmount,
            referenceModel: "Purchase",
            name: purchaseToDelete.supplierName,
            fromBank: payment.bankName,
            date: new Date(),
          });
          await bankStatement.save();
        }
      }
    }

    // Now delete the purchase
    await Purchase.findByIdAndDelete(purchaseToDelete._id);

    res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { 
            deletedPurchase: purchaseToDelete,
            stockHistoriesDeleted: stockHistories.length 
          },
          "Purchase and stock history deleted successfully"
        )
      );
  } catch (error) {
    return next(
      new ApiError(500, error.message || "Something went wrong during deletion")
    );
  }
});  
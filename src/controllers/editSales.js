import Stock from "../models/stock.js";
import Sales from "../models/sales.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import Customer from "../models/customerDetails.js";
import SalePerItem from "../models/salePerItemSchema.js";
import holdSales from "../models/holdSales.js";
import Account from "../models/accounts.js";
import BankStatement from "../models/bankStatement.js";
import StockHistory from "../models/stockHistory.js";

//  Get sale by invoice number
export const getSale = asyncHandler(async (req, res, next) => {
    const { invoiceNumber } = req.query;

    if (!invoiceNumber) {
        return next(new ApiError(400, "Invoice number is required."));
    }

    const sale = await Sales.findOne({ invoiceNumber: Number(invoiceNumber) });
    
    if (!sale) {
        return next(new ApiError(404, "Sale not found."));
    }
    
    if(sale.customerName && sale.contact1) {
        const customer = await Customer.findOne({ contact1: sale.contact1 });
        if(customer) {
          // Calculate the pending amount from this sale that was added to customer balance
          const pendingFromThisSale = (sale.totalAmount - sale.discount) - sale.paidAmount;
          // Previous balance = current balance - pending from this sale
          sale.previousBalance = customer.balance - pendingFromThisSale;
        }
    }
    
    if (!sale) {
        return next(new ApiError(404, "Sale not found."));
    }

    res.status(200).json(new ApiResponse(200, sale, "Sale retrieved successfully."));
});

export const retrieveSales=asyncHandler(async(req,res,next)=>{
    const sales = await holdSales.find({});
    res.status(200).json(new ApiResponse(200, { data: sales }, "Held sales retrieved successfully."));
})

export const deleteSale = asyncHandler(async (req, res, next) => {
  const { invoiceNumber } = req.query;

  if (! invoiceNumber) {
    return next(new ApiError(400, "Invoice number is required."));
  }

  const sale = await Sales.findOneAndDelete({ invoiceNumber: Number(invoiceNumber) });
  if (!sale) {
    return next(new ApiError(404, "Sale not found."));
  }

  // Revert stock quantities
  for (const soldProduct of sale. soldProducts) {
    const stockItem = await Stock.findOne({ productName: soldProduct.productName });
    if (stockItem) {
      stockItem.totalSubQuantity += soldProduct.totalSubQuantity;
      await stockItem.save();
    }

    //  NEW: Revert StockHistory (add back the sold quantity)
    await revertStockHistoryFIFO(
      soldProduct.productName,
      soldProduct. totalSubQuantity
    );
  }

  // Update customer balance if applicable
  if (sale.contact1) {
    const customer = await Customer.findOne({ contact1: sale.contact1 });
    if (customer) {
      const pendingAmount = sale.totalAmount - sale.paidAmount;
      customer.balance -= pendingAmount;
      await customer.save();
    }
  }

  if (
    sale.paymentMethod &&
    Array.isArray(sale.paymentMethod)
  ) {
    for (const payment of sale.paymentMethod) {
      const account = await Account.findOne({ name: payment.bankName });

      if (account) {
        account. totalAmount -= Number(payment.totalAmount);
        await account. save();

        const bankStatement = new BankStatement({
          bankName: payment. bankName,
          transactionType: "saleRefund",
          amount: payment.totalAmount,
          balanceAfterTransaction: account.totalAmount,
          referenceModel: "Sale",
          name: sale.customerName,
          fromBank: payment.bankName,
          date: new Date(),
        });
        await bankStatement.save();
      }
    }
  }

  await SalePerItem. deleteMany({ invoiceNumber: Number(invoiceNumber) });

  res.status(200).json(new ApiResponse(200, sale, "Sale deleted and stock reverted successfully."));
});

export const deleteHoldSale = async (req, res) => {
  try {
    const { id } = req.params;
    await holdSales.findByIdAndDelete(id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const updateSale = asyncHandler(async (req, res, next) => {
  const { invoiceNumber, contact1, totalAmount, customerName, paidAmount,remarks, soldProducts } = req. body;
  
  if (!invoiceNumber) {
    return next(new ApiError(400, "Invoice number is required for updating. "));
  }

  // Find the existing sale record
  const existingSale = await Sales.findOne({ invoiceNumber: Number(invoiceNumber) });
  if (! existingSale) {
    return next(new ApiError(404, "Sale record not found."));
  }

  let customer;
  if (contact1) {
    customer = await Customer.findOne({ contact1 });
    if (!customer) {
      return next(new ApiError(404, "Customer not found."));
    }
  }

  let stockErrors = [];
  let stockUpdates = [];

  // Check stock for each product
  for (const newProduct of soldProducts) {
    const { productName, totalSubQuantity } = newProduct;
    let stockItem = await Stock.findOne({ productName });
    
    if (!stockItem) {
      stockErrors. push(`Stock not found for ${productName}`);
      continue;
    }

    // Find previous sale data
    const previousProduct = existingSale.soldProducts.find(p => p. productName === productName);
    const previousSubQty = previousProduct ? previousProduct. totalSubQuantity : 0;
    const qtyDifference = totalSubQuantity - previousSubQty;

    if (stockItem.totalSubQuantity - qtyDifference < 0) {
      stockErrors.push(`Not enough stock for ${productName} (Available: ${stockItem.totalSubQuantity}, Required: ${totalSubQuantity})`);
    } else {
      stockUpdates.push({ 
        stockItem, 
        qtyDifference, 
        productName, 
        newQty: totalSubQuantity, 
        previousQty: previousSubQty 
      });
    }
  }

  //  NEW: Check for removed products
  const removedProducts = existingSale.soldProducts. filter(
    prevProduct => !soldProducts.find(newProduct => newProduct.productName === prevProduct.productName)
  );

  if (stockErrors.length > 0) {
    return next(new ApiError(400, `Cannot update sale.  Errors: ${stockErrors.join(", ")}`));
  }

  // Update stock and stock history
  for (const { stockItem, qtyDifference, productName, newQty, previousQty } of stockUpdates) {
    // Update main stock
    stockItem.totalSubQuantity -= qtyDifference;
    await stockItem.save();

    //  NEW: Update StockHistory
    if (qtyDifference > 0) {
      // Quantity increased - need to deduct more using FIFO
      await deductFromStockHistoryFIFO(productName, qtyDifference);
    } else if (qtyDifference < 0) {
      // Quantity decreased - need to add back using reverse FIFO
      await revertStockHistoryFIFO(productName, Math.abs(qtyDifference));
    }
    // If qtyDifference === 0, no change needed
  }

  //  NEW: Handle removed products - revert their stock history
  for (const removedProduct of removedProducts) {
    // Add back to main stock
    const stockItem = await Stock. findOne({ productName: removedProduct.productName });
    if (stockItem) {
      stockItem.totalSubQuantity += removedProduct.totalSubQuantity;
      await stockItem.save();
    }

    // Revert stock history
    await revertStockHistoryFIFO(removedProduct.productName, removedProduct.totalSubQuantity);
  }

  //  NEW: Handle newly added products
  for (const newProduct of soldProducts) {
    const wasInPreviousSale = existingSale.soldProducts. find(
      p => p.productName === newProduct.productName
    );

    if (!wasInPreviousSale) {
      // This is a new product added to the sale
      // Deduct from stock history using FIFO
      await deductFromStockHistoryFIFO(newProduct.productName, newProduct.totalSubQuantity);
    }
  }

  // Calculate Previous and New Pending Amounts
  const previousPendingAmount = existingSale. totalAmount - existingSale.paidAmount;
  const newPendingAmount = totalAmount - paidAmount;
  const balanceChange = newPendingAmount - previousPendingAmount;

  if (customer) {
    customer.balance += balanceChange;
    await customer.save();
  }
  if(paidAmount > existingSale.paidAmount){
    const paymentDifference = paidAmount - existingSale.paidAmount;
    if (paymentDifference > 0 && req.body.paymentMethod && Array.isArray(req.body.paymentMethod)) {
      for (const payment of req.body.paymentMethod) {
        const account = await Account.findOne({ name
: payment.bankName });

        if (account) {
          account.totalAmount += Number(payment.totalAmount);
          await account.save();
          const bankStatement = new BankStatement({
            bankName: payment.bankName,
            transactionType: "salePaymentUpdate",
            amount: payment.totalAmount,
            balanceAfterTransaction: account.totalAmount,
            referenceModel: "Sale",
            name: customer ? customer.customerName : customerName,
            fromBank: payment.bankName,
            date: new Date(),
          });
          await bankStatement.save();
        }
      }
    }
  }
  

  // Update the sale record
  const updatedSale = await Sales.findOneAndUpdate(
    { invoiceNumber: Number(invoiceNumber) },
    {
      $set: {
        customerName,
        contact1,
        totalAmount,
        paidAmount,
        remarks,
        isPaid: totalAmount <= paidAmount,
        soldProducts,
      },
    },
    { new: true, runValidators: true }
  );

  res.status(200).json(new ApiResponse(200, updatedSale, "Sale, stock, and customer balance updated successfully."));
});

// FIFO Deduction Function (oldest expiry first)
async function deductFromStockHistoryFIFO(productName, quantityToDeduct) {
  let remaining = quantityToDeduct;

  // Get stock histories sorted by expiry date (oldest first = FIFO)
  const stockHistories = await StockHistory.find({
    productName: productName,
    remainingQuantity: { $gt: 0 },
    isExpired: false,
  }). sort({ expiryDate: 1 }); // Oldest expiry first

  for (let history of stockHistories) {
    if (remaining <= 0) break;

    const deductAmount = Math.min(history.remainingQuantity, remaining);

    history.remainingQuantity -= deductAmount;
    history.soldQuantity += deductAmount;

    await history.save();

    remaining -= deductAmount;
  }

  return {
    success: true,
    totalDeducted: quantityToDeduct - remaining,
  };
}

//  Revert StockHistory - Add back sold quantity (Reverse FIFO)
async function revertStockHistoryFIFO(productName, quantityToRevert) {
  let remaining = quantityToRevert;

  // Get stock histories sorted by expiry date DESCENDING (newest first)
  // This is reverse of FIFO - we add back to the most recently deducted batches first
  const stockHistories = await StockHistory.find({
    productName: productName,
    soldQuantity: { $gt: 0 }, // Only batches that have sold items
    isExpired: false,
  }).sort({ expiryDate: -1 }); // Newest expiry first (reverse FIFO)

  for (let history of stockHistories) {
    if (remaining <= 0) break;

    // How much can we add back to this batch?
    const canAddBack = Math. min(history.soldQuantity, remaining);

    history.remainingQuantity += canAddBack;
    history.soldQuantity -= canAddBack;

    await history. save();

    remaining -= canAddBack;
  }

  // If still remaining (no stock history found), try adding to any available batch
  if (remaining > 0) {
    const anyHistory = await StockHistory.findOne({
      productName: productName,
      isExpired: false,
    }). sort({ expiryDate: -1 });

    if (anyHistory) {
      anyHistory.remainingQuantity += remaining;
      await anyHistory. save();
    }
  }

  return {
    success: true,
    totalReverted: quantityToRevert - remaining,
  };
}
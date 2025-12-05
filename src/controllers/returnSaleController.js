import Sales from "../models/sales.js";
import Stock from "../models/stock.js";
import StockHistory from "../models/stockHistory.js";
import Customer from "../models/customerDetails.js";
import Account from "../models/accounts.js";
import BankStatement from "../models/bankStatement.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";

// Get customer's unpaid sales for return
export const getCustomerUnpaidSales = asyncHandler(async (req, res, next) => {
  try {
    const { contact1 } = req.params;

    if (!contact1) {
      return next(new ApiError(400, "Customer contact is required."));
    }

    // Find all unpaid or partially paid sales for this customer
    const sales = await Sales.find({
      contact1: contact1,
      isPaid: false,
    }).sort({ dateOfSale: -1 });

    if (!sales || sales.length === 0) {
      return res
        .status(200)
        .json(new ApiResponse(200, [], "No unpaid sales found for this customer."));
    }

    res
      .status(200)
      .json(new ApiResponse(200, sales, "Customer unpaid sales fetched successfully."));
  } catch (error) {
    return next(new ApiError(500, error.message || "Failed to fetch customer sales."));
  }
});

// Process return sale - updates original sale record
export const processReturnSale = asyncHandler(async (req, res, next) => {
  try {
    const {
      invoiceNumber,
      contact1,
      returnedProducts,
      refundedAmount,
      bankName,
      remarks,
    } = req.body;

    if (!invoiceNumber || !returnedProducts || returnedProducts.length === 0) {
      return next(new ApiError(400, "Invoice number and returned products are required."));
    }

    // Find the original sale
    const sale = await Sales.findOne({ invoiceNumber });
    if (!sale) {
      return next(new ApiError(404, "Sale not found with this invoice number."));
    }

    let totalReturnAmount = 0;

    // Process each returned product
    for (const returnedItem of returnedProducts) {
      const { productName, returnQuantity } = returnedItem;

      // Find the product in the original sale
      const soldProductIndex = sale.soldProducts.findIndex(
        (p) => p.productName === productName
      );

      if (soldProductIndex === -1) {
        return next(
          new ApiError(400, `Product ${productName} not found in this sale.`)
        );
      }

      const soldProduct = sale.soldProducts[soldProductIndex];

      // Check if return quantity is valid
      if (returnQuantity > soldProduct.totalSubQuantity) {
        return next(
          new ApiError(
            400,
            `Cannot return ${returnQuantity} of ${productName}. Only ${soldProduct.totalSubQuantity} was sold.`
          )
        );
      }

      // Calculate return amount for this product
      const returnAmount = returnQuantity * soldProduct.salePriceSubUnit;
      totalReturnAmount += returnAmount;

      // Update the sold product quantity
      soldProduct.totalSubQuantity -= returnQuantity;
      soldProduct.totalPrice =
        soldProduct.totalSubQuantity * soldProduct.salePriceSubUnit;

      // If quantity becomes 0, remove the product from sale
      if (soldProduct.totalSubQuantity <= 0) {
        sale.soldProducts.splice(soldProductIndex, 1);
      }

      // Add stock back to inventory
      await Stock.updateOne(
        { productName: productName.trim() },
        { $inc: { totalSubQuantity: returnQuantity } }
      );

      // Add to StockHistory as return
      await addToStockHistoryAsReturn(
        productName.trim(),
        returnQuantity,
        soldProduct.costPriceSubUnit,
        soldProduct.conversionRate,
        soldProduct.primaryUnit,
        soldProduct.secondaryUnit
      );
    }

    // Update sale totals
    sale.totalAmount -= totalReturnAmount;

    // Recalculate if sale is fully paid
    const remainingBalance = sale.totalAmount - sale.paidAmount - sale.discount;
    sale.isPaid = remainingBalance <= 0;

    // Add remarks about return
    sale.remarks = sale.remarks
      ? `${sale.remarks} | Return: ${remarks || "Items returned"}`
      : `Return: ${remarks || "Items returned"}`;

    await sale.save();

    // Update customer balance (reduce what they owe)
    if (contact1) {
      const customer = await Customer.findOne({ contact1 });
      if (customer) {
        // Reduce balance by the return amount (minus any refund given)
        const balanceReduction = totalReturnAmount - (refundedAmount || 0);
        customer.balance -= balanceReduction;
        await customer.save();
      }
    }

    // Record withdrawal from account if refund was given
    if (refundedAmount > 0 && bankName) {
      const account = await Account.findOne({ name: bankName });
      if (account) {
        account.totalAmount -= refundedAmount;
        await BankStatement.create({
          bankName: bankName,
          date: new Date(),
          amount: refundedAmount,
          balanceAfterTransaction: account.totalAmount,
          referenceModel: "ReturnSale",
          transactionType: "withdrawal",
          name: sale.customerName || "Return Sale",
        });
        await account.save();
      }
    }

    res.status(200).json(
      new ApiResponse(
        200,
        {
          updatedSale: sale,
          totalReturnAmount,
          refundedAmount: refundedAmount || 0,
        },
        "Return processed successfully. Sale record updated."
      )
    );
  } catch (error) {
    return next(
      new ApiError(500, error.message || "Failed to process return sale.")
    );
  }
});

// Helper function to add returned stock to StockHistory
async function addToStockHistoryAsReturn(
  productName,
  quantityToAdd,
  costPriceSubUnit,
  conversionRate,
  primaryUnit,
  secondaryUnit
) {
  const stock = await Stock.findOne({ productName });
  if (!stock) return;

  // Set expiry date to 1 year from now for returned items
  const expiryDate = new Date();
  expiryDate.setFullYear(expiryDate.getFullYear() + 1);

  const returnHistory = new StockHistory({
    productId: stock._id,
    productName: productName,
    initialQuantity: quantityToAdd,
    remainingQuantity: quantityToAdd,
    soldQuantity: 0,
    expiryDate: expiryDate,
    isExpired: false,
    conversionRate: conversionRate || stock.conversionRate,
    primaryUnit: primaryUnit || stock.primaryUnit,
    secondaryUnit: secondaryUnit || stock.secondaryUnit,
    supplierName: "Return Sale",
    purchaseDate: new Date(),
  });

  await returnHistory.save();
  return { success: true, addedQuantity: quantityToAdd };
}

// Get sale by invoice number for return
export const getSaleForReturn = asyncHandler(async (req, res, next) => {
  try {
    const { invoiceNumber } = req.params;

    const sale = await Sales.findOne({ invoiceNumber: Number(invoiceNumber) });

    if (!sale) {
      return next(new ApiError(404, "Sale not found."));
    }

    res.status(200).json(new ApiResponse(200, sale, "Sale fetched successfully."));
  } catch (error) {
    return next(new ApiError(500, error.message || "Failed to fetch sale."));
  }
});

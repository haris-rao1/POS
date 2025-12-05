import Sales from "../models/sales.js";
import Stock from "../models/stock.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import Customer from "../models/customerDetails.js";
import SalePerItem from "../models/salePerItemSchema.js";
import holdSales from "../models/holdSales.js";
import Account from "../models/accounts.js";
import BankStatement from "../models/bankStatement.js";
import StockHistory from "../models/stockHistory.js";

export const processSale = asyncHandler(async (req, res, next) => {
  try {
    const {
      customerName,
      totalAmount,
      contact1,
      dateOfSale,
      paidAmount,
      soldProducts,
      discount,
      bankName,
      cashPayment,
      remarks
    } = req. body;
    
    let paymentMethod = [];
    if(paidAmount > 0){
      paymentMethod.push({
        totalAmount: paidAmount,
        date: new Date(),
        bankName,
      });
    }
    if(cashPayment > 0){
      paymentMethod.push({
        totalAmount: cashPayment,
        date: new Date(),
        bankName: "Cash",
      });
    }
    
    if (
      ! dateOfSale ||
      paidAmount === undefined ||
      ! soldProducts ||
      ! Array.isArray(soldProducts) ||
      soldProducts.length === 0
    ) {
      return next(new ApiError(400, "Missing required sale fields. "));
    }

    // Validate and update stock for each sold product
    for (const product of soldProducts) {
      const stockItem = await Stock.findOne({ productName: product. productName.trim() });
      if (!stockItem) {
        return next(new ApiError(400, `Product ${product.productName} not found in stock.`));
      }
      if ((stockItem.totalSubQuantity || 0) < product.totalSubQuantity) {
        return next(
          new ApiError(
            400,
            `Insufficient stock for ${product.productName}. Available: ${stockItem.totalSubQuantity}, Required: ${product.totalSubQuantity}`
          )
        );
      }
    }
    
    // Calculate remaining balance
    const finalRemainingBalance = totalAmount - paidAmount - cashPayment - discount;

    // Create new sale
    const newSale = new Sales({
      customerName,
      contact1,
      totalAmount: totalAmount,
      paidAmount: paidAmount + cashPayment,
      isPaid: finalRemainingBalance <= 0,
      remarks,
      dateOfSale,
      soldProducts: soldProducts.map(p => ({
        productName: p.productName,
        conversionRate: Number(p.conversionRate),
        primaryUnit: p.primaryUnit || "",
        secondaryUnit: p.secondaryUnit || "",
        costPriceSubUnit: Number(p.costPriceSubUnit),
        salePriceSubUnit: Number(p.salePriceSubUnit),
        totalSubQuantity: Number(p. totalSubQuantity),
        totalPrice: Number(p.totalPrice),
      })),
      discount,
      paymentMethod
    });

    await newSale. save();

    // Deduct sold quantity from stock
    for (const product of soldProducts) {
      // Deduct from main Stock
      await Stock.updateOne(
        { productName: product. productName.trim() },
        { $inc: { totalSubQuantity: -product.totalSubQuantity } }
      );

      //  NEW: Deduct from StockHistory using FIFO (oldest expiry first)
      await deductFromStockHistoryFIFO(
        product.productName. trim(),
        product.totalSubQuantity
      );

      // Save SalePerItem
      await new SalePerItem({
        invoiceNumber: newSale. invoiceNumber,
        productName: product.productName,
        conversionRate: product.conversionRate,
        costPriceSubUnit: product.costPriceSubUnit,
        salePriceSubUnit: product. salePriceSubUnit,
        totalPrice: product.totalPrice,
        dateOfSale: dateOfSale,
        primaryUnit: product.primaryUnit,
        totalSaleSubQuantity: product. totalSubQuantity,
        secondaryUnit: product.secondaryUnit,
        customerName,
        contact1,
      }). save();
    }

    if (contact1) {
      // **Update or Create Customer Balance**
      let customer = await Customer.findOne({ contact1 });
      if (customer) {
        customer.balance += finalRemainingBalance;
        soldProducts.forEach(item => {
          const newPrice = item. salePriceSubUnit * item.conversionRate;

          // Check if product already exists
          const existing = customer.lastPurchaseHistory.find(
            h => h.productName === item.productName
          );

          if (existing) {
            existing.lastPrice = newPrice;
            customer.lastBillingDate = dateOfSale;
          } else {
            customer.lastBillingDate = dateOfSale;
            customer.lastPurchaseHistory. push({
              productName: item.productName,
              lastPrice: newPrice
            });
          }
        });
        await customer.save();
        newSale.previousBalance = customer.balance;
      } else {
        customer = new Customer({
          customerName,
          contact1,
          balance: finalRemainingBalance,
          lastBillingDate: dateOfSale
        });

        soldProducts.forEach(item => {
          customer.lastPurchaseHistory.push({
            productName: item.productName,
            lastPrice: item.salePriceSubUnit * item. conversionRate,
          });
        });
        await customer. save();
      }
    }

    // Record in Accounts
    if (paidAmount > 0) {
    const account = await Account.findOne({ name: bankName });
    if (account) {
      account.totalAmount += paidAmount;
      await BankStatement. create({
        bankName: bankName,
        date: new Date(),
        amount: paidAmount,
        balanceAfterTransaction: account. totalAmount,
        referenceModel: "Sale",
        transactionType: 'deposit',
        name: newSale. customerName,
      });
      await account.save();
    }
  }
  if( cashPayment > 0) {
    const cashAccount = await Account.findOne({ name: "Cash" });
    if (cashAccount) {
      cashAccount.totalAmount += cashPayment;
      await BankStatement.create({
        bankName: "Cash",
        date: new Date(),
        amount: cashPayment,
        balanceAfterTransaction: cashAccount.totalAmount,
        referenceModel: "Sale",
        transactionType: 'deposit',
        name: newSale. customerName,
      });
      await cashAccount.save();
    }
  }

    res. status(201).json(
      new ApiResponse(201, newSale, "Sale recorded and stock updated successfully.")
    );
  } catch (error) {
    return next(
      new ApiError(500, error.message || "Internal Server Error. Please try again later.")
    );
  }
});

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

export const holdSale = asyncHandler(async (req, res, next) => {
  try {
    const {
      customerName,
      totalAmount,
      contact1,
      dateOfSale,
      paidAmount,
      soldProducts,
      discount 
    } = req.body;
    if (
      !dateOfSale ||
      paidAmount === undefined ||
      !soldProducts ||
      !Array.isArray(soldProducts) ||
      soldProducts.length === 0
    ) {
      return next(new ApiError(400, "Missing required sale fields."));
    }

    // hold sale
    let newSale=new holdSales({
      customerName,
      contact1,
      totalAmount: totalAmount,
      paidAmount: paidAmount,
      dateOfSale,
      soldProducts: soldProducts.map(p => ({
        productName: p.productName,
        conversionRate: Number(p.conversionRate),
        primaryUnit: p.primaryUnit || "",
        secondaryUnit: p.secondaryUnit || "",
        costPriceSubUnit: Number(p.costPriceSubUnit),
        salePriceSubUnit: Number(p.salePriceSubUnit),
        totalSubQuantity: Number(p.totalSubQuantity),
        totalPrice: Number(p.totalPrice),
      })),
      discount,
    });

    await newSale.save();

    res.status(201).json(
      new ApiResponse(201, "Sale holded successfully.")
    );
  } catch (error) {
    return next(
      new ApiError(500, error.message || "Internal Server Error. Please try again later.")
    );
  }
});
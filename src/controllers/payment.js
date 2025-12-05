import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import Sales from '../models/sales.js';
import Purchase from '../models/purchase.js';
import Customer from '../models/customerDetails.js';
import Account from '../models/accounts.js';
import BankStatement from '../models/bankStatement.js';


export const findPayment = asyncHandler(async (req, res) => {
  const { paymentType, invoiceNumber, contact1 } = req.body;

  if (!paymentType) {
      throw new ApiError(400, 'Payment type is required');
  }

  let searchCriteria = {};

  if (paymentType === 'receive' && invoiceNumber) {
      searchCriteria.invoiceNumber = invoiceNumber;
      searchCriteria.isPaid = false;
  } else if (paymentType === 'receive' && contact1) {
      searchCriteria.contact1 = contact1;
      searchCriteria.balance = { $gt: 0 };
  } else if (paymentType === 'pay' && invoiceNumber) {
      searchCriteria.purchaseInvoiceNumber = invoiceNumber;
      searchCriteria.isPaid = false;
  } else if (paymentType === 'pay' && contact1) {
      searchCriteria = {
          contact1,
          isPaid: false,
      };
  } else {
      throw new ApiError(400, 'Please provide either Invoice No or Contact No');
  }

  let paymentRecord;

  if (paymentType === 'receive' && invoiceNumber) {
      paymentRecord = await Sales.findOne(searchCriteria);
  } else if (paymentType === 'receive' && contact1) {
      paymentRecord = await Customer.findOne(searchCriteria);
  } else if (paymentType === 'pay' && invoiceNumber) {
      paymentRecord = await Purchase.findOne(searchCriteria);
  } else if (paymentType === 'pay' && contact1) {
      paymentRecord = await Purchase.find(searchCriteria);

      if (paymentRecord.length > 0) {
        let data = {};
          const totalAmount = paymentRecord.reduce((sum, record) => sum + record.totalPurchaseAmount, 0);
          const totalPaid = paymentRecord.reduce((sum, record) => sum + record.totalPaidAmount, 0);
          const supplierName = paymentRecord[paymentRecord.length - 1]?.supplierName || "N/A";
          const remainingBalance = totalAmount - totalPaid;
          data.remainingBalance=remainingBalance;
          data.supplierName=supplierName;
          return res.status(200).json(new ApiResponse(200, data, 'Payment record found')); 
      }
  }

  // Ensure a single response is sent
  if (!paymentRecord || (Array.isArray(paymentRecord) && paymentRecord.length === 0)) {
      throw new ApiError(404, 'No pending payment record found');
  }

  return res.status(200).json(new ApiResponse(200, paymentRecord, 'Payment record found'));
});


// Handle Payment (pay or receive)
export const handlePayment = async (req, res) => {
  try {
    let { invoiceNumber, contact1, paidAmount, paymentType, bankName } = req.body;
    if (bankName === 'Select Account' || !bankName) {
      return res.status(400).json(new ApiResponse(400, {}, 'Please select a valid bank account'));
    }
    // Validate paid amount
    paidAmount = parseInt(paidAmount);
    if (!paidAmount || isNaN(paidAmount)) {
      return res.status(400).json(new ApiResponse(400, {}, 'Paid amount must be a valid number'));
    }

    let updatedRecord;

    if (paymentType === 'pay') {
      // PAY: Search and update in Purchase schema
      if (invoiceNumber) {
        let account = await Account.findOne({ name: bankName });
        if (account.totalAmount >= paidAmount) {
          updatedRecord = await updatePaymentRecord(Purchase, 'purchaseInvoiceNumber', invoiceNumber, paidAmount, bankName);
          account.totalAmount -= paidAmount;
          await account.save();
          
          await BankStatement.create({
      bankName: bankName,
      transactionType: "withdrawal",
      amount: paidAmount,
      balanceAfterTransaction: account.totalAmount,
      referenceModel: "Purchase",
      date: new Date(),
    });

        } else {
          return res.status(400).json(new ApiResponse(400, {}, 'Insufficient funds in the selected account'));
        }
      } else if (contact1) {
        let searchCriteria = {
          $or: [{ contact1 }], // Match either contact field
          isPaid: false, // Only unpaid purchases
        };

        let account = await Account.findOne({ name: bankName });
        if (account.totalAmount >= paidAmount) {
          account.totalAmount -= paidAmount;
          await account.save();

           await BankStatement.create({
      bankName: bankName,
      transactionType: "withdrawal",
      amount: paidAmount,
      balanceAfterTransaction: account.totalAmount,
      referenceModel: "Purchase",
      date: new Date(),
    });

        } else {
          return res.status(400).json(new ApiResponse(400, {}, 'Insufficient funds in the selected account'));
        }

        let paymentRecords = await Purchase.find(searchCriteria).sort({ createdAt: 1 }); // Sort oldest first
        if (!paymentRecords.length) {
          return res.status(404).json(new ApiResponse(404, {}, 'No pending payments found for this contact'));
        }

        let remainingPaidAmount = paidAmount;
        for (let purchase of paymentRecords) {
          if (remainingPaidAmount <= 0) break; // Stop if user's amount is fully distributed

          let totalAmount = purchase.totalPurchaseAmount || 0;
          let paidAmount = purchase.totalPaidAmount || 0;
          let remainingAmount = totalAmount - paidAmount;

          if (remainingAmount > 0) {
            let amountToPay = Math.min(remainingAmount, remainingPaidAmount); // Pay only what is needed

            purchase.totalPaidAmount += amountToPay;
            remainingPaidAmount -= amountToPay;

            if (purchase.totalPaidAmount >= totalAmount) {
              purchase.isPaid = true; // Mark as fully paid
            }
            purchase.paymentMethod.push({ bankName, date: Date.now(), totalAmount: amountToPay });

            await purchase.save(); // Save changes
          }
        }
        return res.status(200).json(new ApiResponse(200, updatedRecord, 'Payment successful'));
      } else {
        return res.status(400).json(new ApiResponse(400, {}, 'Provide either invoice number or contact number'));
      }
    } else if (paymentType === 'receive') {
      if (invoiceNumber) {
        // RECEIVE: Search and update in Sales schema by invoice
        updatedRecord = await updatePaymentRecord(Sales, 'invoiceNumber', invoiceNumber, paidAmount, bankName);
        let account = await Account.findOne({ name: bankName });
        if (account) {
          account.totalAmount += paidAmount;
          await account.save();
        }
         await BankStatement.create({
      bankName: bankName,
      transactionType: "deposit",
      amount: paidAmount,
      balanceAfterTransaction: account.totalAmount,
      referenceModel: "Sale",
      date: new Date(),
    });
      } else if (contact1) {
        // RECEIVE: If only contact is given, deduct payment from customer balance
        const customer = await Customer.findOne({ contact1 });
        if (!customer) {
          return res.status(404).json(new ApiResponse(404, {}, 'No customer record found for this contact'));
        }

        let account = await Account.findOne({ name: bankName });
        if (account) {
          account.totalAmount += paidAmount;
          await account.save();
        }
await BankStatement.create({
      bankName: bankName,
      transactionType: "deposit",
      amount: paidAmount,
      balanceAfterTransaction: account.totalAmount,
      referenceModel: "Sale",
      date: new Date(),
    });
       const updatedBalance = customer.balance - paidAmount;

// Update customer balance
const updatedCustomer = await Customer.findOneAndUpdate(
  { contact1 },
  { $set: { balance: updatedBalance < 0 ? 0 : updatedBalance } },
  { new: true }
);

updatedRecord = updatedCustomer;

// Use only the actual paid amount to clear unpaid sales
if (paidAmount > 0) {
  await clearUnpaidSales(contact1, paidAmount, bankName);
}
      } else {
        return res.status(400).json(new ApiResponse(400, {}, 'Provide either invoice number or contact number'));
      }
    }

    if (!updatedRecord) {
      return res.status(404).json(new ApiResponse(404, {}, 'No pending payment record found'));
    }

    res.status(200).json(new ApiResponse(200, updatedRecord, 'Payment successful'));
  } catch (error) {
    res.status(500).json(new ApiResponse(500, {}, 'An unexpected error occurred'));
  }
};


// Helper function to update payment record and mark as paid when balance reaches 0
const updatePaymentRecord = async (Model, invoiceField, invoiceNumber, paidAmount, bankName) => {
  const record = await Model.findOne({ [invoiceField]: invoiceNumber });
  if (!record) {
    throw new Error('No matching record found');
  }
  const updatedPaidAmount = (record.paidAmount ||record.totalPaidAmount || 0) + paidAmount;
  const remainingAmount = (record.totalAmount || 0) - updatedPaidAmount;
  
  if(Model.modelName=="Sales"){
    const customer = await Customer.findOne({
      $or: [
        { contact1: record.contact1 },
        { contact1: record.contact2 }
      ]
    });
    
    if (customer) {
      customer.balance -= (paidAmount);
      await customer.save();
    }
  }
  const fieldToIncrement = Model.modelName === "Sales" ? "paidAmount" : "totalPaidAmount";

return await Model.findOneAndUpdate(
  { [invoiceField]: invoiceNumber },
  {
    $set: {
      isPaid: remainingAmount <= 0,
    },
    $inc: {
      [fieldToIncrement]: paidAmount,
    },
    $push: {
      paymentMethod: {
        bankName,
        date: Date.now(),
        totalAmount: paidAmount,
      },
    },
  },
  { new: true }
);
};

// Helper function to clear old unpaid sales
const clearUnpaidSales = async (contact1, remainingPayment, bankName) => {
  try
  {const unpaidSales = await Sales.find({ contact1, isPaid: false }).sort({ dateOfSale: 1 });

  for (const sale of unpaidSales) {
    if (remainingPayment <= 0) break;

    const amountToPay = Math.min(remainingPayment, Number(sale.totalAmount) - Number(sale.paidAmount));
    sale.paidAmount += amountToPay;
    remainingPayment -= amountToPay;

    if (Number(sale.paidAmount) >= Number(sale.totalAmount)) {
      sale.isPaid = true;
    }
 sale.paymentMethod.push({ bankName, date: Date.now(), totalAmount: amountToPay });
    await sale.save();
  }
}catch(err){console.error(err); }
};

import Account from "../models/accounts.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import BankStatement from "../models/bankStatement.js";

//  Add or update account
export const addAccount = asyncHandler(async (req, res, next) => {
    let { name, details, amount } = req.body;
    name = name.trim(); // Remove spaces from the start and end of the name

    if (!name || !amount) {
        return next(new ApiError(400, "Account name and amount are required."));
    }

    let account = await Account.findOne({ name });

    if (account) {
        // Update existing account
        account.totalAmount += Number(amount);
        if(details){
            account.details=details;
        }
        account.lastUpdated = new Date();
        await account.save();
    } else {
        // Create new account
        account = await Account.create({
            name,
            details,
            totalAmount: amount,
        });
    }

    res.status(201).json(new ApiResponse(201, account, "Account updated successfully"));
});


export const transferMoney = asyncHandler(async (req, res) => {
  const { fromAccount, toAccount, transferAmount } = req.body;

  // 1️⃣ Validate required fields
  if (!fromAccount || !toAccount || !transferAmount) {
    throw new ApiError(400, "From account, to account, and amount are required.");
  }

  if (fromAccount === toAccount) {
    throw new ApiError(400, "Cannot transfer money to the same account.");
  }

  const amount = Number(transferAmount);
  if (isNaN(amount) || amount <= 0) {
    throw new ApiError(400, "Invalid transfer amount.");
  }

  // 2️⃣ Fetch both accounts
  const sender = await Account.findOne({ name: fromAccount });
  const receiver = await Account.findOne({ name: toAccount });

  if (!sender) throw new ApiError(404, `Sender account "${fromAccount}" not found.`);
  if (!receiver) throw new ApiError(404, `Receiver account "${toAccount}" not found.`);

  // 3️⃣ Check sender balance
  if (sender.totalAmount < amount) {
    throw new ApiError(
      400,
      `Insufficient balance in ${fromAccount}. Available: ${sender.totalAmount}`
    );
  }

  // 4️⃣ Update balances
  sender.totalAmount -= amount;
  receiver.totalAmount += amount;

  await sender.save();
  await receiver.save();

  // 5️⃣ Create bank statements
  await BankStatement.create(
    {
      bankName: sender.name,
      transactionType: "transfer-out",
      amount: amount,
      balanceAfterTransaction: sender.totalAmount,
      referenceModel: "Transfer",
      toBank:receiver.name,
      date: new Date(),
    });

   await BankStatement.create(
    {
      bankName: receiver.name,
      transactionType: "transfer-in",
      amount: amount,
      balanceAfterTransaction: receiver.totalAmount,
      referenceModel: "Transfer",
      fromBank:sender.name,
      date: new Date(),
    },
  );
  // 6️⃣ Send response
  res
    .status(200)
    .json(new ApiResponse(200, { fromAccount, toAccount, amount }, "Money transferred successfully"));
});



//  Get all accounts
export const getAccounts = asyncHandler(async (req, res) => {
    const accounts = await Account.find().sort({ lastUpdated: -1 });
    res.status(200).json(new ApiResponse(200, accounts, "All accounts fetched"));
});

// delete specific account
export const deleteAccount = asyncHandler(async (req, res) => {
    const { name } = req.body;

    if (!name) throw new ApiError(400, "Account name is required");

    const account = await Account.findOneAndDelete({ name });

    if (!account) throw new ApiError(404, "Account not found");

    res.status(200).json(new ApiResponse(200, `${name} has been deleted successfully.`));
});



export const bankStatement= asyncHandler(async (req, res) => {
  const { bankName, from, to, type } = req.query;

  const filter = { bankName };
  if (type) filter.transactionType = type;
  if (from && to) filter.date = { $gte: new Date(from), $lte: new Date(to) };

  const statements = await BankStatement.find(filter).sort({ date: -1 });
  res.status(200).json(new ApiResponse(200, statements, "Statements fetched successfully"));
})
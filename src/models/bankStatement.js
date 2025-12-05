import mongoose from "mongoose";

const bankStatementSchema = new mongoose.Schema(
  {
    bankName: {
      type: String,
      required: true,
      trim: true,
    },
    transactionType: {
      type: String,
      enum: ["deposit", "withdrawal", "transfer-in","transfer-out", "expense", "income","purchaseRefund","saleRefund","salePaymentUpdate","purchasePaymentUpdate"],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    balanceAfterTransaction: {
      type: Number,
      required: true,
    },
    referenceModel: {
      type: String,
      enum: ["Expense", "Sale","Purchase", "Transfer", "ManualAdjustment"],
    },
    name: { type: String },
    fromBank: { type: String, trim: true },
    toBank: { type: String, trim: true },
    date: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  { timestamps: true }
);

const BankStatement = mongoose.model("BankStatement", bankStatementSchema);
export default BankStatement;
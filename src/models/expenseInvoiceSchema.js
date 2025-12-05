import mongoose from "mongoose";

const counterSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  seq: { type: Number, default: 1 }, // Start from 1000
});

const expenseInvoiceCounter = mongoose.model("expenseInvoiceCounter", counterSchema);
export default expenseInvoiceCounter;

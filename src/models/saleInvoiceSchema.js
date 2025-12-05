import mongoose from "mongoose";

const counterSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  seq: { type: Number, default: 1 }, // Start from 1
});

const saleInvoiceCounter = mongoose.model("SaleInvoiceCounter", counterSchema);
export default saleInvoiceCounter;
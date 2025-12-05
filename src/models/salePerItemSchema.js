import mongoose from "mongoose";
const salePerItemSchema = new mongoose.Schema({
  invoiceNumber:{
    type: Number,
    required: true,
  },
  productName: {
    type: String,
  },
  conversionRate: {
    type: Number,
  },
  costSubUnit: {
    type: Number,
  },
  sellingPriceSubUnit: {
    type: Number,
  },
  totalSaleSubQuantity: {
    type: Number,
  },
  discountPerUnit: {
    type: Number,
  },
  totalPrice: {
    type: Number,
  },
  customerName: {
    type: String,
  },
  contact1: {
    type: String,
  },
  dateOfSale: {
    type: Date,
    default: Date.now,
  },
  primaryUnit: {
    type: String,
  },
  secondaryUnit: {
    type: String,
  },
});
const SalePerItem = mongoose.models.salePerItemSchema || mongoose.model("salePerItemSchema", salePerItemSchema);
export default SalePerItem;
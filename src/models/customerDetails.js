import mongoose from "mongoose";

const customerSchema = new mongoose.Schema({
  customerName: {
    type: String,
    required: true,
  },
  contact1: {
    type: String,
    unique: true,
    required: true,
  },
  address: {
    type: String,
  },
  balance: {
    type: Number,
    default: 0,
  },
  priceGroup: {
    type: String,
  },
  lastBillingDate: {
    type: Date,
  },
  lastPurchaseHistory: [
    {
      productName: String,
      lastPrice: Number,         
    }
  ],
});

const Customer = mongoose.model("Customer", customerSchema);
export default Customer;

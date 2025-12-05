import mongoose from "mongoose";

const vendorSchema = new mongoose.Schema({
  vendorName: {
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
  rawItemBalance:{
    type:Number,
    default:0,
  },
  lastPurchaseHistory: [
    {
      productName: String,
      lastPrice: Number,
    }
  ],
});

const Vendor = mongoose.model("vendor", vendorSchema);
export default Vendor;

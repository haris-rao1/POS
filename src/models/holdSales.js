import mongoose from "mongoose";

const holdSalesSchema = new mongoose.Schema(
  {
    soldProducts: [
      {
        productName: { type: String, required: true },
        conversionRate: { type: Number, required: true },
        costPriceSubUnit: { type: Number, required: true },
        salePriceSubUnit: { type: Number, required: true },
        totalPrice: { type: Number, required: true },
        primaryUnit: { type: String },
        secondaryUnit: { type: String },
        totalSubQuantity: { type: Number },
      },
    ],
    discount: {
      type: Number,
      default: 0,
    }, 
    totalAmount: {
      type: Number,
      required: true,
    },
    paidAmount: {
      type: Number,
      required: true,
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
  },
  { timestamps: true }
);

const holdSales = mongoose.models.holdSales || mongoose.model("holdSales", holdSalesSchema);
export default holdSales;
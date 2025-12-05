import mongoose from "mongoose";
import saleInvoiceCounter from "./saleInvoiceSchema.js";
const salesSchema = new mongoose.Schema(
  {
    invoiceNumber: {
      type: Number,
      unique: true,
    },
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
    remarks:{
      type: String,
    },
    isPaid: {
      type: Boolean,
      required: true,
    },
    dateOfSale: {
      type: Date,
      default: Date.now,
    },
    paymentMethod: {
      type: [Object],
    },
    previousBalance:{
      type: Number,
    },
  },
  { timestamps: true }
);

// **Auto-Increment Invoice Number**
salesSchema.pre("save", async function (next) {
  try {
    if (!this.invoiceNumber) {
      const counter = await saleInvoiceCounter.findOneAndUpdate(
        { name: "invoiceNumber" }, // Filter condition
        { $inc: { seq: 1 } }, // Increment invoice counter
        { new: true, upsert: true } // Create if not exists
      );

      if (!counter) {
        throw new Error("Counter not found or failed to initialize");
      }

      this.invoiceNumber = counter.seq;
    }
    next();
  } catch (error) {
    next(error);
  }
});

// Check if model already exists, use it — otherwise create it
const Sales = mongoose.models.Sales || mongoose.model("Sales", salesSchema);
export default Sales;
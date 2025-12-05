// models/stockHistorySchema.js
import mongoose from "mongoose";

const stockHistorySchema = new mongoose.Schema(
  {
    // Link to your existing Stock (product)
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Stock",
      required: true,
    },
    productName: {
      type: String,
      required: true,
      index: true,
    },
    purchaseId: {
      type: mongoose.Schema. Types.ObjectId,
      ref: "Purchase",
    },
    purchaseInvoiceNumber: {
      type: Number,
    },

    // Quantity tracking (in sub-units - same as your system)
    initialQuantity: {
      type: Number,
      required: true,
    },
    remainingQuantity: {
      type: Number,
      required: true,
    },
    soldQuantity: {
      type: Number,
      default: 0,
       },
    // Units (same as your Stock schema)
    primaryUnit: String,
    secondaryUnit: String,
    conversionRate: {
      type: Number,
      default: 1,
    },

    // Dates
    purchaseDate: {
      type: Date,
      default: Date.now,
    },
    expiryDate: {
      type: Date,
      required: true,
    },

    // Supplier
    supplierName: String,

    // Status flags
    isExpired: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Important: Index for FIFO (oldest expiry first)
stockHistorySchema.index({ productId: 1, expiryDate: 1 });
stockHistorySchema.index({ productName: 1, expiryDate: 1 });

const StockHistory =
  mongoose.models.StockHistory ||
  mongoose.model("StockHistory", stockHistorySchema);

export default StockHistory;
import mongoose from "mongoose";
const stockSchema = new mongoose.Schema(
  {
    barcode: {
      type: String,
    },
    productName: {
      type: String,
      required: [true, "Item name is required"],
      trim: true,
      index: true,
    },
    category: {
      type: String,
      trim: true,
    },
    manufacturer: {
      type: String,
      trim: true,
    },
    primaryUnit: {
      type: String,
      required: true,
    },
    secondaryUnit: {
      type: String,
    },
    conversionRate: {
      type: Number,
      default: 1,
    },
    totalSubQuantity: {
      type: Number,
      default: 0,
    },
    costPriceSubUnit: {
      type: Number,
      required: [true, "Cost price is required"],
      min: [0, "Cost price cannot be negative"],
    },
    salePrice1SubUnit: {
      type: Number,
      required: [true, "Selling price is required"],
      min: [0, "Selling price cannot be negative"],
    },
    salePrice2SubUnit: {
      type: Number,
      min: [0, "Selling price cannot be negative"],
    },
    salePrice3SubUnit: {
      type: Number,
      min: [0, "Selling price cannot be negative"],
    },
    salePrice4SubUnit: {
      type: Number,
      min: [0, "Selling price cannot be negative"],
    },
    salePrice5SubUnit: {
      type: Number,
      min: [0, "Selling price cannot be negative"],
    },
    reorderLevel: {
      type: Number,
      default: 10,
      min: [0, "Reorder level cannot be negative"],
    },
  },
  {
    timestamps: true,
  }
);

// Prevent overwriting the model
const Stock = mongoose.models.Stock || mongoose.model("Stock", stockSchema);
export default Stock;

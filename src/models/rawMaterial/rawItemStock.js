import mongoose from "mongoose";
const rawItemStockSchema = new mongoose.Schema( 
  {
    productName: {
      type: String,
      required: [true, "Item name is required"],
      trim: true,
      index: true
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
      min: [0, "Cost price cannot be negative"]
    },
    reorderLevel: {
      type: Number,
      default: 10,
      min: [0, "Reorder level cannot be negative"]
    },
  },
  { 
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);




// Prevent overwriting the model
const rawItemStock = mongoose.models.rawItemStock || mongoose.model("rawItemStock", rawItemStockSchema);
export default rawItemStock;
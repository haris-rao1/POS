import mongoose from "mongoose";

const rawItemProductListSchema = new mongoose.Schema(
  {
    productName: {
      type: String,
      required: true,
      unique: true, // Ensures product names are unique
    },
    primaryUnit: {
      type: String,
  },
    secondaryUnit: {
      type: String,
    },
    conversionRate: {
      type: Number,
      default: 1,
    },
  },
  { timestamps: true }
);

const rawItemProductList = mongoose.model("rawItemProductList", rawItemProductListSchema);
export default rawItemProductList;
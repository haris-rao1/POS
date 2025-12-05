import mongoose from "mongoose";
import addItemCounter from "./addItemSchema.js";

const { Schema, model } = mongoose;

const productListSchema = new Schema(
  {
    srNo: {
      type: Number,
    },
    barcode: {
      type: String,
    },
    productName: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      index: true,
    },
    urduName: {
      type: String,
      trim: true,
    },

    //  Category / Manufacturer
    category: {
      type: String,
      trim: true,
    },
    manufacturer: {
      type: String,
      trim: true,
    },

    //  Units
    primaryUnit: {
      type: String,
      required: true,
      trim: true,
    },
    secondaryUnit: {
      type: String,
      trim: true,
    },
    conversionRate: {
      type: Number,
      default: 1,
      min: [1, "Conversion rate must be at least 1"],
    },

    //  Stock Info
    totalSubQuantity: {
      type: Number,
      default: 0,
    },
    reorderLevel: {
      type: Number,
      default: 0,
    },
    //  Pricing
    costPriceSubUnit: {
      type: Number,
      default: 0,
    },
    totalAmount: {
      type: Number,
      default: 0,
    },
    salePrice1SubUnit: {
      type: Number,
      default: 0,
    },
    salePrice2SubUnit: {
      type: Number,
      default: 0,
    },
    salePrice3SubUnit: {
      type: Number,
      default: 0,
    },
    salePrice4SubUnit: {
      type: Number,
      default: 0,
    },
    salePrice5SubUnit: {
      type: Number,
      default: 0,
    },
    //  Image / File
    image: {
      type: String, // store URL or path from your upload folder
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

productListSchema.pre("save", async function (next) {
  try {
    if (!this.srNo) {
      const counter = await addItemCounter.findOneAndUpdate(
        { name: "ItemNo" }, // Filter condition
        { $inc: { seq: 1 } }, // Increment invoice counter
        { new: true, upsert: true } // Create if not exists
      );

      if (!counter) {
        throw new Error("Counter not found or failed to initialize");
      }

      this.srNo = counter.seq;
    }
    next();
  } catch (error) {
    next(error);
  }
});

const ProductList = mongoose.models.productList || model("productList", productListSchema);

export default ProductList;

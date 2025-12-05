import mongoose from "mongoose";

const targetProductSchema = new mongoose.Schema(
  {
      productName: { type: String, required: true },
      quantity: { type: Number, required: true },
      primaryUnit: { type: String, required: true },
      secondaryUnit: { type: String },
      conversionRate: { type: Number, default: 1 },
      totalSubQuantity: { type: Number, required: true },
      costPriceSubUnit: { type: Number, default: 0 },
      salePrice1SubUnit: { type: Number, default: 0 },
      salePrice2SubUnit: { type: Number, default: 0 },
      salePrice3SubUnit: { type: Number, default: 0 },
      salePrice4SubUnit: { type: Number, default: 0 },
      salePrice5SubUnit: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const targetProduct =
  mongoose.models.targetProduct ||
  mongoose.model("targetProduct", targetProductSchema);

export default targetProduct;

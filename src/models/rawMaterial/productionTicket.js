import mongoose from "mongoose";

const productionTicketSchema = new mongoose.Schema(
  {
    ticketNumber: {
      type: Number,
      unique: true,
    },
    // Target product to be produced (goes to main Stock)
    targetProduct: {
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
    // Raw materials used (deducted from rawItemStock)
    rawMaterials: [
      {
        productName: { type: String, required: true },
        quantity: { type: Number, required: true },
        primaryUnit: { type: String },
        secondaryUnit: { type: String },
        conversionRate: { type: Number, default: 1 },
        totalSubQuantity: { type: Number, required: true },
        costPriceSubUnit: { type: Number, default: 0 },
      },
    ],
    // Calculated total cost of raw materials
    totalRawMaterialCost: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled"],
      default: "pending",
    },
    createdBy: {
      type: String,
    },
    confirmedBy: {
      type: String,
    },
    confirmedAt: {
      type: Date,
    },
    notes: {
      type: String,
    },
  },
  { timestamps: true }
);

// Auto-increment ticket number
productionTicketSchema.pre("save", async function (next) {
  try {
    if (!this.ticketNumber) {
      const lastTicket = await mongoose.models.ProductionTicket
        .findOne({})
        .sort({ ticketNumber: -1 });
      this.ticketNumber = lastTicket ? lastTicket.ticketNumber + 1 : 1001;
    }
    next();
  } catch (error) {
    next(error);
  }
});

const ProductionTicket =
  mongoose.models.ProductionTicket ||
  mongoose.model("ProductionTicket", productionTicketSchema);

export default ProductionTicket;

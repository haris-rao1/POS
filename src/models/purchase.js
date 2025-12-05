import mongoose from "mongoose";
const purchaseSchema = new mongoose.Schema(
  {
    purchaseInvoiceNumber: {
      type: Number,
    },
    supplierName: {
      type: String,
    },
    contact1: {
      type: String,
    },
    dateOfPurchase: {
      type: Date,
    },
    items: [
      {
        productName: {
          type: String,
          required: true,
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
        quantity: {
          type: Number,
          required: true,
          default: 1,
        },
        piece: {
          type: Number,
          default: 0,
        },
        itemAmount: {
          type: Number,
          default: 0,
          required: true,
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
        reorderLevel: {
          type: Number,
          default: 10,
        },
        expiryDate: {
          type: Date,
        },
        expiredQuantity: {
          type: Number,
          default: 0,
        },
      },
    ],
    totalPaidAmount: {
      type: Number,
    },
    isPaid: {
      type: Boolean,
    },
    totalPurchaseAmount: {
      type: Number,
      default: 0,
    },
    paymentMethod: {
      type: [Object],
    },
    expiryDate: {
      type: Date,
    },
  },
  { timestamps: true }
);

const Purchase = mongoose.model("Purchase", purchaseSchema);
export default Purchase;

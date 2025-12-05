import mongoose from "mongoose";
import rawItemProductList from "./rawItemProductList.js";
import rawItemPurchaseInvoiceCounter from "./rawItemPurchaseInvoiceSchema.js";

const rawItemPurchaseSchema = new mongoose.Schema(
  {
    rawItemPurchaseInvoiceNumber: {
      type: Number,
      required: true,
      unique: true,
    },
    supplierName: {
      type: String,
    },
    contact1: {
      type: String,
    },
    contact2: {
      type: String,
    },
    dateOfrawItemPurchase: {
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
          required: true,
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
        totalSubQuantity: {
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

        reorderLevel: {
          type: Number,
          default: 10,
        },
      },
    ],
    totalPurchaseAmount: {
      type: Number,
    },
    totalPaidAmount: {
      type: Number,
    },
    imageUrl: {
      type: String,
    },
    isPaid: {
      type: Boolean,
    },
    totalrawItemPurchaseAmount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// 🔹 Middleware to Ensure Product Exists & Generate Invoice Number
rawItemPurchaseSchema.pre("validate", async function (next) {
  try {
    // Step 1: Ensure Each Product in Items Exists in rawItemProductList
    for (const item of this.items) {
      const existingProduct = await rawItemProductList.findOne({
        productName: item.productName,
      });

      if (!existingProduct) {
        await rawItemProductList.create({
          productName: item.productName,
          primaryUnit: item.primaryUnit,
          secondaryUnit: item.secondaryUnit || "",
          conversionRate: item.conversionRate || 1,
        });
      }
      // Calculate profit for each item
      if (item.profitAmountPerItem) {
        const profitAmount = parseInt(item.profitAmountPerItem);
        item.totalProfitAmountExpected = profitAmount * item.quantity;
      }
      // Calculate total amount for each item
      item.totalAmount = item.itemAmount * item.quantity;
    }

    // Step 2: Update totalrawItemPurchaseAmount for the entire rawItemPurchase
    this.totalrawItemPurchaseAmount = this.items.reduce(
      (total, item) => total + item.totalAmount,
      0
    );

    // Step 3: Generate rawItemPurchase Invoice Number if Not Set
    if (!this.rawItemPurchaseInvoiceNumber) {
      const counter = await rawItemPurchaseInvoiceCounter.findOneAndUpdate(
        { name: "rawItemPurchaseInvoice" },
        { $inc: { seq: 1 } },
        { new: true, upsert: true }
      );

      if (!counter) {
        throw new Error("Counter not found or failed to initialize");
      }

      this.rawItemPurchaseInvoiceNumber = counter.seq; // Assign the incremented value
    }

    next(); // Everything is set, move to saving the document
  } catch (error) {
    next(error);
  }
});

const rawItemPurchase = mongoose.model(
  "rawItemPurchase",
  rawItemPurchaseSchema
);
export default rawItemPurchase;

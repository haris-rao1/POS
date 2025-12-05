import mongoose from "mongoose";
import expenseInvoiceCounter from "./expenseInvoiceSchema.js";
const expenseSchema = new mongoose.Schema({
    id:{
        type:Number,
        unique:true,
    },
  date: {
    type: Date,
    required: true,
  },
  expenseCategory: {
    type: String,
    required: true,
    trim: true,
  },
  subCategory: {
    type:String,
    trim: true,
  },
  amount: {
    type: Number,
    required: true,
    min: 0,
  },
  description: {
    type: String,
    trim: true,
  },
}, { timestamps: true });
expenseSchema.pre("save", async function (next) {
    try {
      if (!this.id) {
        const counter = await expenseInvoiceCounter.findOneAndUpdate(
          { name: "ExpanceInvoiceNumber" }, // Filter condition
          { $inc: { seq: 1 } }, // Increment invoice counter
          { new: true, upsert: true } // Create if not exists
        );
  
        if (!counter) {
          throw new Error("Counter not found or failed to initialize");
        }
  
        this.id = counter.seq;
      }
      next();
    } catch (error) {
      next(error);
    }
  });

const Expense = mongoose.model("Expense", expenseSchema);
export default Expense;
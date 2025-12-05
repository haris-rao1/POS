import mongoose from "mongoose";

const expenseCategorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
  },
  subCategory: {
    type: [{ type: String}],
    trim: true,
  },
}, { timestamps: true });

const expenseCategory = mongoose.model("expenseCategory", expenseCategorySchema);
export default expenseCategory;
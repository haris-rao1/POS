import mongoose from "mongoose";

const { Schema, model } = mongoose;

const categoryListSchema = new Schema(
  {
    categoryName: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      index: true,
    },
  },
  { timestamps: true }
);

export default model("categoryList", categoryListSchema);
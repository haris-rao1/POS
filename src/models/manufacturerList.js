import mongoose from "mongoose";

const { Schema, model } = mongoose;

const manufacturerListSchema = new Schema(
  {
    manufacturerName: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      index: true,
    },
  },
  { timestamps: true }
);

export default model("manufacturerList", manufacturerListSchema);

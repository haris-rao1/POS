// models/CompanySettings.js
import mongoose from "mongoose";

const { Schema, model } = mongoose;

const companySettingsSchema = new Schema(
  {
    companyName: {
      type: String,
      required: true,
      trim: true,
      index: true,
      unique: true,
    },

    // Contacts
    contact1: {
      type: String,
      required: true,
      trim: true,
    },
    contact2: {
      type: String,
      trim: true,
    },
    // Address & location
    address: {
      type: String,
      trim: true,
    },
    // Branding & visuals
    logo: { type: String },
    printLanguage: { type: String, trim: true, default: "english" },
    
  },
  { timestamps: true }
);

export default model("CompanySettings", companySettingsSchema);

import mongoose from "mongoose";

const accountSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
  },
  details: {
    type: String,
    default: "",
  },
  totalAmount: {
    type: Number,
    default: 0,
  },
  lastUpdated: {
    type: Date,
    default: Date.now,
  },
});

const Account = mongoose.model("Account", accountSchema);
export default Account;

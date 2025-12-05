import mongoose from "mongoose";

const addItemCounterSchema = new mongoose.Schema({
  name: { type: String, required: true },
  seq: { type: Number, default: 1 }, // Starting sequence from 1
});

const AddItemCounter = mongoose.model("AddItemCounter", addItemCounterSchema);
export default AddItemCounter;
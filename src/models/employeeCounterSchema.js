import mongoose from "mongoose";

const employeeCounterSchema = new mongoose.Schema({
  name: { type: String, required: true },
  seq: { type: Number, default: 1 }, // Starting sequence from 1
});

const EmployeeCounter = mongoose.model("EmployeeCounter", employeeCounterSchema);
export default EmployeeCounter;

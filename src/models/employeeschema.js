import mongoose from "mongoose";
import EmployeeCounter from "./employeeCounterSchema.js";


const PaymentSchema = new mongoose.Schema({
  month: {
    type: String, // Example: "2025-05"
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  deductionAmount:{
    type:Number,
    default:0
  },
  paymentDate: {
    type: Date,
  },
}, { _id: false }); // Disable _id for sub-documents

const EmployeeSchema = new mongoose.Schema({
  id: { type: Number, unique: true },
  name: { type: String, required: true },
  fatherName:{type:String,required:true},
  qualification:{type:String},
  gender:{type:String,required:true},
  cnic:{type:String},
  photo:{type:String},
  role: { type: String, required: true },
  contact1: { type: String},
  address: { type: String},
  dateOfJoining: { type: Date, required: true },
  dateOfRelieving: { type: Date, default: null },
  salaryAmount: { type: Number, required: true },
  advanceAmount: { type: Number, default: 0 },
  advanceHistory:{type:Array,default:[]},
  incrementHistory:{type:Array,default:[]},
  deductionHistory:{type:Array,default:[]},
  deductionInstallments:{type:Number,default:0},
  status: { type: String, enum: ["Active", "Inactive"], default: "Active" },
  // New: Payment details (monthly)
  payments: [PaymentSchema],
}, { timestamps: true });

// Auto-increment `id` before saving
EmployeeSchema.pre("save", async function (next) {
  try {
    if (!this.id) {
      const counter = await EmployeeCounter.findOneAndUpdate(
        { name: "EmployeeNumber" },
        { $inc: { seq: 1 } },
        { new: true, upsert: true }
      );
      this.id = counter.seq;
    }
    next();
  } catch (error) {
    next(error);
  }
});

const Employee = mongoose.model("Employee", EmployeeSchema) || mongoose.model("Employee", EmployeeSchema);
export default Employee;

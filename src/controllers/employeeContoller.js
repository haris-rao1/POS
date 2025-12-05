import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import Employee from "../models/employeeschema.js";
import Expense from "../models/expense.js";
import EmployeeMonthlyAttendance from "../models/employeeMonthlyAttendence.js";
import sharp from "sharp";
import cloudinary from "../config/cloudinary.js";
import { Readable } from "stream";

const compressAndUploadImage = async (fileBuffer) => {
  const compressedBuffer = await sharp(fileBuffer)
    .resize({ width: 400 })
    .jpeg({ quality: 50 })
    .toBuffer();

  const bufferStream = Readable.from(compressedBuffer);
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "students",
        resource_type: "image",
        format: "jpg",
      },
      (error, result) => (error ? reject(error) : resolve(result))
    );
    bufferStream.pipe(stream);
  });
};
export const addEmployee = asyncHandler(async (req, res) => {
  try {
    const {
      name,
      fatherName,
      qualification,
      gender,
      cnic,
      photo,
      role,
      contact1,
      address,
      dateOfJoining,
      salaryAmount,
    } = req.body;

    // Upload and compress photo
    let imageUrl = null;
    if (req.file) {
      try {
        const uploadResult = await compressAndUploadImage(req.file.buffer);
        imageUrl = uploadResult.secure_url;
      } catch (error) {
        return next(new ApiError(500, "Image processing failed"));
      }
    }
    const employee = new Employee({
      name,
      fatherName,
      qualification,
      gender,
      cnic,
      photo,
      role,
      contact1,
      address,
      dateOfJoining,
      salaryAmount,
      ...(imageUrl && { photo: imageUrl }),
    });
    await employee.save();
    res
      .status(201)
      .json(new ApiResponse(201, employee, "Employee added successfully!"));
  } catch (error) {
    throw new ApiError(400, "Failed to add employee", error);
  }
});

export const getEmployees = asyncHandler(async (req, res) => {
  try {
    const employees = await Employee.find();
    res
      .status(200)
      .json(new ApiResponse(200, employees, "Employees fetched successfully!"));
  } catch (error) {
    throw new ApiError(500, "Failed to fetch employees", error);
  }
});

export const getEmployeeById = asyncHandler(async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const month = req.query.month;

    if (isNaN(id) || !month || !/^\d{4}-\d{2}$/.test(month)) {
      return res
        .status(400)
        .json({ message: "Valid 'id' and 'month' (YYYY-MM) are required." });
    }

    const employee = await Employee.findOne({ id });
    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    let payment = employee.payments.find((p) => p.month === month);

    if (!payment) {
      // Create default unpaid payment entry
      payment = {
        month,
        amount: 0,
        isPaid: false,
      };
      employee.payments.push(payment);
      employee.markModified("payments"); // Tell Mongoose the array was modified
      await employee.save();
    }

    const attendance = await EmployeeMonthlyAttendance.findOne({
      month: month,
      employeeId: employee._id,
    });
    let days = "";
    let present = 0,
      absent = 0,
      leave = 0,
      totalDays = 0,
      attendancePercent = 0;

    if (attendance && attendance.days) {
      days = attendance.days;
      totalDays = days.length;

      for (const char of days) {
        if (char === "P") present++;
        else if (char === "A") absent++;
        else if (char === "L") leave++;
      }
      attendancePercent =
        totalDays > 0
          ? (100 - ((absent + leave) / totalDays) * 100).toFixed(0)
          : 0;
    }
    res.status(200).json(
      new ApiResponse(
        200,
        {
          name: employee.name,
          salaryAmount: employee.salaryAmount,
          payment,
          present,
          absent,
          leave,
          attendancePercent,
        },
        "Employee with salary data retrieved"
      )
    );
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

export const paySalary = asyncHandler(async (req, res) => {
  try {
    const { id, month, amount, deductionAmount } = req.body;

    if (!id || !month || amount == null) {
      return res
        .status(400)
        .json({ message: "Missing required fields: id, month, amount" });
    }

    const employee = await Employee.findOne({ id });
    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    // Find payment for the month
    let payment = employee.payments.find((p) => p.month === month);

    if (payment) {
      // Update existing payment
      payment.amount = amount;
      payment.deductionAmount = deductionAmount;
      payment.paymentDate = new Date();
    } else {
      // Add new payment
      payment = {
        month,
        amount,
        deductionAmount,
        paymentDate: new Date(),
      };
      employee.payments.push(payment);
    }

    // Handle deduction
    if (deductionAmount > 0) {
      employee.deductionHistory.push({
        deductionAmount,
        date: new Date(),
      });
      employee.advanceAmount -= deductionAmount;
      employee.deductionInstallments--;
    }

    await employee.save();

    const expense = new Expense({
      date: Date.now(),
      expenseCategory: "Employee Advance Salary", // renamed key to keep consistent structure
      amount: amount,
    });
    await expense.save();

    res.status(200).json({ message: "Salary paid successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

export const getEmployeeByIdToUpdate = asyncHandler(async (req, res) => {
  try {
    const employeeId = req.params.employeeId;
    const employee = await Employee.findOne({ id: employeeId });
    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }
    const now = new Date();
    // Previous month (we subtract 1)
    const previousMonthDate = new Date(
      now.getFullYear(),
      now.getMonth() -1,
      2
    );
    const previousMonthStr = previousMonthDate.toISOString().slice(0, 7);
    
   const attendance = await EmployeeMonthlyAttendance.findOne({
  month: previousMonthStr,
  employeeId: employee._id,
});


const dateOfJoining = new Date(employee.dateOfJoining);
const prevMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
let daysBeforeJoining = 0;

// If they joined during the previous month
if (
  dateOfJoining.getFullYear() === prevMonthDate.getFullYear() &&
  dateOfJoining.getMonth() === prevMonthDate.getMonth()
) {
  daysBeforeJoining = dateOfJoining.getDate() - 1;
}
let absent = 0;
let holidays = 0;
let totalDays = 0;
let holidaysBeforeJoining = 0;

if (attendance && attendance.days) {
  for (let i = 0; i < attendance.days.length; i++) {
    const char = attendance.days[i];
    totalDays++;
    if (char === "A" || char ==="L"){ absent++ };
    if (char === "H") {
      holidays++;
      
      if (i < daysBeforeJoining) {
        holidaysBeforeJoining++;
      }
    } 
  }
}
absent = absent + holidaysBeforeJoining;
const empData=employee.toObject();
empData.absent=absent
    res
      .status(200)
      .json(
        new ApiResponse(200, empData, "Employee with salary data retrieved")
      );
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

export const updateEmployee = asyncHandler(async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Find and update employee
    const updatedEmployee = await Employee.findOneAndUpdate(
      { id: id }, // Find by Employee ID
      updateData, // Update with new data
      { new: true } // Return updated record
    );

    if (!updatedEmployee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    res.json({ message: "Employee updated successfully", updatedEmployee });
  } catch (error) {
    res.status(500).json({ message: "Error updating employee", error });
  }
});

export const advanceSalary = asyncHandler(async (req, res) => {
  try {
    const { empId, advanceAmount, noOfInstallments } = req.body;
    const employee = await Employee.findOne({ id: empId });
    if (!employee) {
      throw new ApiError(404, "Employee not found");
    }
    employee.advanceAmount += Number(advanceAmount);
    employee.deductionInstallments = noOfInstallments;
    employee.advanceHistory.push({
      advanceAmount,
      noOfInstallments,
      date: new Date(),
    });
    await employee.save();

    const expense = new Expense({
      date: Date.now(),
      expenseCategory: "Employee Advance Salary", // renamed key to keep consistent structure
      amount: advanceAmount,
    });
    await expense.save();
    res
      .status(201)
      .json(
        new ApiResponse(201, employee, "Advance Payment added successfully")
      );
  } catch (error) {
    throw new ApiError(500, "Error adding advance Payment", error);
  }
});

export const salarySlip = asyncHandler(async (req, res) => {
  try {
    const employees = await Employee.find({ status: "Active"});
    const now = new Date();
    // Previous month (we subtract 1)
    const previousMonthDate = new Date(
      now.getFullYear(),
      now.getMonth() -1,
      2
    );
    const previousMonthStr = previousMonthDate.toISOString().slice(0, 7);
    
    const attendances = await EmployeeMonthlyAttendance.find({
      month: previousMonthStr,
    });

    const salarySlip = employees.map((employee) => {
      const attendance = attendances.find(
        (a) => a.employeeId.toString() === employee._id.toString()
      );
const dateOfJoining = new Date(employee.dateOfJoining);
const now = new Date();

let daysBeforeJoining = 0;

// Get previous month (handles January → December correctly)
const prevMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
if (
  dateOfJoining.getFullYear() === prevMonthDate.getFullYear() &&
  dateOfJoining.getMonth() === prevMonthDate.getMonth()
) {
  daysBeforeJoining = dateOfJoining.getDate() - 1;
}


let absent = 0;
let holidays = 0;
let totalDays = 0;
let holidaysBeforeJoining = 0;

if (attendance && attendance.days) {
  for (let i = 0; i < attendance.days.length; i++) {
    const char = attendance.days[i];
    totalDays++;
    if (char === "A" || char ==="L"){ absent++ };
    if (char === "H") {
      holidays++;
      
      if (i < daysBeforeJoining) {
        holidaysBeforeJoining++;
      }
    } 
  }
}
absent = absent + holidaysBeforeJoining;
      return {
        id: employee.id,
        incrementHistory: employee.incrementHistory[employee.incrementHistory.length - 1],
        name: employee.name,
        role: employee.role,
        salaryAmount: employee.salaryAmount,
        advanceAmount: employee.advanceAmount,
        deductionInstallments: employee.deductionInstallments,
        absent,
        totalDays,
      };
    });

    res
      .status(200)
      .json(
        new ApiResponse(200, salarySlip, "Salary Slip fetched successfully")
      );
  } catch (error) {
    throw new ApiError(500, "Error fetching salary slip", error);
  }
});

export const increment = asyncHandler(async (req, res) => {
  try {
    const { empId, incrementAmount } = req.body;
    const employee = await Employee.findOne({ id: empId });
    if (!employee) {
      throw new ApiError(404, "Employee not found");
    }
    employee.salaryAmount += Number(incrementAmount);
    employee.incrementHistory.push({
      incrementAmount: incrementAmount,
      incrementDate: new Date(),
    });
    await employee.save();
    res
      .status(201)
      .json(new ApiResponse(201, employee, "Increament added successfully"));
  } catch (error) {
    throw new ApiError(500, "Error adding increament", error);
  }
});

export const deleteAdvanceRecord = async (req, res) => {
  try {
    const { employeeId, date } = req.params;
    const recordDate = new Date(date);
    const employee = await Employee.findOne({ id: employeeId });
    if (!employee) {
      return res.status(404).json({ error: "Employee not found" });
    }

    const advanceRecord = employee.advanceHistory.find(
      (record) => new Date(record.date).getTime() === recordDate.getTime()
    );

    if (!advanceRecord) {
      return res.status(404).json({ error: "Advance record not found" });
    }

    employee.advanceAmount -= advanceRecord.advanceAmount;

    employee.advanceHistory = employee.advanceHistory.filter(
      (record) => new Date(record.date).getTime() !== recordDate.getTime()
    );

    await employee.save();

    res.json({ message: "Advance record deleted successfully" });
  } catch (error) {
    console.error("Error deleting advance:", error);
    res
      .status(500)
      .json({ error: "Server error while deleting advance record" });
  }
};
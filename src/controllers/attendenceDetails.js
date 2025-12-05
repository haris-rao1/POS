import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import Employee from "../models/employeeschema.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import  WorkAssignments from "../models/workAssignment.js"
// GET: API to fetch attendance data
export const getAttendenceData = asyncHandler(async (req, res) => {
  const month = parseInt(req.query.month) || new Date().getMonth() + 1;
  const year = parseInt(req.query.year) || new Date().getFullYear();
  const employeeId = req.params.employeeId;

  // Fetch the employee based on the provided employeeId and status as 'Active'
  const employee = await Employee.findOne({ id: employeeId });
  // If employee is not found, throw an error
  if (!employee) {
    throw new ApiError(404, "Employee not found or has no attendance records");
  }
  // Filter the attendance records based on the provided month and year
  const filteredAttendance = employee.attendance.filter(att => {
    const attDate = new Date(att.date);
    return attDate.getMonth() + 1 === month && attDate.getFullYear() === year;
  });

  const filteredWorkAssignments = await WorkAssignments.find({
    empId: employeeId,
    date: {
      $gte: new Date(year, month - 1, 1), // Start of the month
      $lt: new Date(year, month, 1), // Start of the next month
    },
  });

 
  // Loop through attendance and sum workAssignment amount per date
  const attendanceWithAmounts = filteredAttendance.map(att => {
    const attDateStr = new Date(att.date).toDateString();

    // Sum all work assignment amounts for the same date
    const totalAmount = filteredWorkAssignments
      .filter(w => new Date(w.date).toDateString() === attDateStr)
      .reduce((sum, item) => sum + (item.amountCollected || 0), 0);

    return {
      ...att.toObject(),
      workAssignmentAmount: totalAmount
    };
  });

  const responseData = {
    attendance: attendanceWithAmounts,
  };

  // Return the response
  return res.status(200).json(
    new ApiResponse(
      200,
      responseData,
      `Attendance fetched for employee for ${month}/${year}`
    )
  );
});
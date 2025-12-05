import express from 'express';
import Employee from '../models/employeeschema.js';
import EmployeeMonthlyAttendance from '../models/employeeMonthlyAttendence.js';
import { getDaysInMonth } from '../utils/attendence.js';

const router = express.Router();


// ===============================
// EMPLOYEE ATTENDANCE ROUTES
// ===============================

// ✅ Get all employees with attendance for a given month
router.get('/employee-data', async (req, res) => {
  
  const { month } = req.query;
  if (!month) return res.status(400).json({ error: "Month is required" });

  try {
    const employees = await Employee.find({ status: "Active" });

    const attendanceDocs = await EmployeeMonthlyAttendance.find({
      employeeId: { $in: employees.map(e => e._id) },
      month
    });

    const attendanceMap = Object.fromEntries(attendanceDocs.map(doc => [doc.employeeId.toString(), doc.days]));
    const fallbackDays = "P".repeat(getDaysInMonth(month));

    const data = employees.map(e => ({
      _id: e._id,
      id: e.id,
      name: e.name,
      role: e.role,
      attendance: attendanceMap[e._id.toString()] || fallbackDays
    }));

    res.json(data);
  } catch (err) {
    console.error("Error loading employee attendance:", err);
    res.status(500).json({ error: "Failed to load employee attendance" });
  }
});

// ✅ Bulk update employee attendance
router.post('/update-employeeAttendence', async (req, res) => {
  const { month, records } = req.body;
  if (!month || !Array.isArray(records)) {
    return res.status(400).json({ error: "Month and records are required" });
  }

  try {
    await Promise.all(records.map(async ({ employeeId, days }) => {
      await EmployeeMonthlyAttendance.findOneAndUpdate(
        { employeeId, month },
        { $set: { days } },
        { upsert: true }
      );
    }));
    res.status(200).json({ message: "Employee attendance updated successfully" });
  } catch (err) {
    console.error("Error saving employee attendance:", err);
    res.status(500).json({ error: "Failed to save employee attendance" });
  }
});

export default router;

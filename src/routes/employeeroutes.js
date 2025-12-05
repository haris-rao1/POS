import express from "express";
import { addEmployee, advanceSalary, getEmployeeById, getEmployeeByIdToUpdate, getEmployees, paySalary, updateEmployee,salarySlip,increment,deleteAdvanceRecord } from "../controllers/employeeContoller.js";

import multer from "multer";

const storage=multer.memoryStorage(); //save the file as buffer in memory
const upload=multer({storage});


const router = express.Router();

// Reports Management Routes
router.post("/addEmployee",upload.single('photo'),  addEmployee);
router.put("/update/:id",updateEmployee);
router.get("/allEmployee",  getEmployees);
router.get("/update/get-EmployeeById/:employeeId",getEmployeeByIdToUpdate)
router.get("/get-EmployeeById/:id", getEmployeeById);
router.post("/pay-Salary",paySalary)
router.post("/advance-salary",advanceSalary)
router.get("/salarySlip",salarySlip)
router.put("/increment",increment)
router.delete("/deleteAdvance/:employeeId/:date", deleteAdvanceRecord);


export default router;
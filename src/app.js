import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import viewsRoutes from "./routes/viewroutes.js";
import inventoryRoutes from "./routes/inventryroutes.js";
import employeeRoutes from "./routes/employeeroutes.js"
import expenseRoutes from './routes/expensesroutes.js'
import paymentroutes from "./routes/paymentroutes.js";
import customerRoutes from "./routes/addAndViewCustomer.js";
import vendorRoutes from "./routes/vendorRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import companySettingsRoutes from "./routes/companySettingsRoutes.js";
import searchListRoutes from "./routes/searchListRoutes.js";
import "./schedulers/expiryStockShedular.js";
import attendenceroutes from './routes/attendenceroutes.js';
import rawMaterialRoutes from './routes/rawMaterialRoutes.js';


dotenv.config();

const app = express();

// Derive __filename and __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);



//  Middleware Setup
app.use(cors({
    origin: process.env.CORS_ORIGIN?.split(",") || "http://localhost:3000",
    credentials: true,  
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
}));




app.use(cookieParser());
app.use(express.json({ limit: "16mb" }));
app.use(express.urlencoded({ extended: true, limit: "16mb" }));




// Set View Engine & Serve Static Files
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));



app.use(express.static(path.join(__dirname, "../public")));
app.use("/script", express.static(path.join(__dirname, "../src/views/script")));


  
// Routes
app.use("/", viewsRoutes);
app.use("/inventory", inventoryRoutes);
app.use("/employee", employeeRoutes);
app.use('/expenses',expenseRoutes)
app.use("/attendence", attendenceroutes);
app.use("/transactions", paymentroutes);
app.use("/customers", customerRoutes);
app.use("/vendors", vendorRoutes);
app.use('/admin',adminRoutes)
app.use("/api", companySettingsRoutes);
app.use('/api/attendance',attendenceroutes)
app.use('/searchList', searchListRoutes);
app.use('/rawMaterial', rawMaterialRoutes);


// Error Handling Middleware
app.use((err, req, res, next) => {
    console.error("Error:", err.message);
    res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || "Internal Server Error",
    });
});

export { app };
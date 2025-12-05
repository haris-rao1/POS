import Customer from "../models/customerDetails.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import Vendor from "../models/vendorDetails.js";
import BankStatement from "../models/bankStatement.js";
import Sales from "../models/sales.js";

// Fetch customer details based on contact number
export const findCustomer = asyncHandler(async (req, res, next) => {
  try {
    const customer = await Customer.findOne({ contact1: req.params.contact1 });

    if (!customer) {
      return next(new ApiError(404, "Customer not found"));
    }

    return res.status(200).json(
      new ApiResponse(
        200,
        {
          customerName: customer.customerName,
          balance: customer.balance,
          address: customer.address,
          priceGroup: customer.priceGroup,
          lastBillingDate: customer.lastBillingDate,
        },
        "Customer found successfully"
      )
    );
  } catch (error) {
    return next(new ApiError(500, "Internal Server Error", error));
  }
});

export const addCustomer = async (req, res) => {
  try {
    const { customerName, contact1, balance, address, priceGroup } = req.body;

    const existing = await Customer.findOne({ contact1 });

    if (existing) {
      // Update existing customer's balance
      existing.balance += Number(balance); // Ensure balance is a number
      existing.address = address; // Update address
      existing.priceGroup = priceGroup; // Update price group
      await existing.save();
      return res
        .status(200)
        .json({ message: "Existing customer updated with new balance." });
    }

    // Create new customer
    const customer = new Customer({ customerName, contact1, balance, address,priceGroup });
    await customer.save();
    res.status(201).json({ message: "New customer added successfully." });
  } catch (error) {
    res.status(500).json({ message: "Server error." });
  }
};

// GET /customers/all
export const getAllCustomers = async (req, res) => {
  try {
    const customers = await Customer.find().sort({ updatedAt: -1 });
    res.status(200).json(new ApiResponse(200, customers, "All customers fetched"));
  } catch (error) {
    res.status(500).json(new ApiError(500, "Server error", error));
  }
}; 


export const getAllVendors = async (req, res) => {
  try {
    const customers = await Vendor.find().sort({ updatedAt: -1 });
    res.status(200).json(new ApiResponse(200, customers, "All customers fetched"));
  } catch (error) {
    res.status(500).json(new ApiError(500, "Server error", error));
  }
}; 

// DELETE /customers/delete/:id
export const deleteCustomer = async (req, res) => {
  try {
    const { contact1 } = req.params;
    const deletedCustomer = await Customer.findOneAndDelete({ contact1 });

    if (!deletedCustomer) {
      return res.status(404).json({ message: "Customer not found." });
    }
    res.status(200).json({ message: "Customer deleted successfully." });
  } catch (error) {
    res.status(500).json({ message: "Server error." });
  }
};

// GET /customers/statement/:customerName - Get bank statements for a customer (Sale reference)
export const getCustomerStatement = asyncHandler(async (req, res, next) => {
  const { customerName } = req.params;
  const { from, to } = req.query;

  if (!customerName) {
    return next(new ApiError(400, "Customer name is required"));
  }

  const filter = {
    name: customerName,
    referenceModel: "Sale",
  };

  // Add date filter if provided
  if (from && to) {
    const fromDate = new Date(from);
    fromDate.setHours(0, 0, 0, 0); // Start of day
    
    const toDate = new Date(to);
    toDate.setHours(23, 59, 59, 999); // End of day
    
    filter.date = { $gte: fromDate, $lte: toDate };
  }

  const statements = await BankStatement.find(filter).sort({ date: -1 });

  // Also fetch customer details for balance info
  const customer = await Customer.findOne({ customerName });

 const totalSales =await Sales.aggregate([
    { $match: { customerName: customerName } },
    { $group: { _id: null, totalAmount: { $sum: "$totalAmount" } } }
  ]);

  res.status(200).json(
    new ApiResponse(
      200,
      {
        statements,
        customer: customer
          ? {
              customerName: customer.customerName,
              balance: customer.balance,
              contact1: customer.contact1,
            }
          : null,
        totalSales: totalSales.length > 0 ? totalSales[0].totalAmount : 0,
      },
      "Customer statements fetched successfully"
    )
  );
});
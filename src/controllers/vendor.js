import Vendor from "../models/vendorDetails.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import BankStatement from "../models/bankStatement.js";
import Purchase from "../models/purchase.js";

// Fetch vendor details based on contact number
export const findVendor = asyncHandler(async (req, res, next) => {
  try {
    const vendor = await Vendor.findOne({ contact1: req.params.contact1 });

    if (!vendor) {
      return next(new ApiError(404, "Vendor not found"));
    }

    return res.status(200).json(
      new ApiResponse(
        200,
        {
          vendorName: vendor.vendorName,
          balance: vendor.balance,
          address: vendor.address,
        },
        "Vendor found successfully"
      )
    );
  } catch (error) {
    return next(new ApiError(500, "Internal Server Error", error));
  }
});

export const addVendor = async (req, res) => {
  try {
    const { vendorName, contact1, balance, address } = req.body;

    const existing = await Vendor.findOne({ contact1 });

    if (existing) {
      // Update existing vendor's balance
      existing.balance += Number(balance); // Ensure balance is a number
      existing.address = address; // Update address
      await existing.save();
      return res
        .status(200)
        .json({ message: "Existing vendor updated with new balance." });
    }

    // Create new vendor
    const vendor = new Vendor({ vendorName, contact1, balance, address });
    await vendor.save();
    res.status(201).json({ message: "New vendor added successfully." });
  } catch (error) {
    res.status(500).json({ message: "Server error." });
  }
};

// GET /vendors/all
export const getAllVendors = async (req, res) => {
  try {
    const vendors = await Vendor.find().sort({ updatedAt: -1 });
    res.status(200).json(new ApiResponse(200, vendors, "All vendors fetched"));
  } catch (error) {
    res.status(500).json(new ApiError(500, "Server error", error));
  }
}; 



// DELETE /vendors/delete/:id
export const deleteVendor = async (req, res) => {
  try {
    const { contact1 } = req.params;
    const deletedVendor = await Vendor.findOneAndDelete({ contact1 });

    if (!deletedVendor) {
      return res.status(404).json({ message: "Vendor not found." });
    }
    res.status(200).json({ message: "Vendor deleted successfully." });
  } catch (error) {
    res.status(500).json({ message: "Server error." });
  }
};

// GET /vendors/statement/:vendorName - Get bank statements for a vendor (Purchase reference)
export const getVendorStatement = asyncHandler(async (req, res, next) => {
  const { vendorName } = req.params;
  const { from, to } = req.query;

  if (!vendorName) {
    return next(new ApiError(400, "Vendor name is required"));
  }

  const filter = {
    name: vendorName,
    referenceModel: "Purchase",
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

  // Also fetch vendor details for balance info
  const vendor = await Vendor.findOne({ vendorName });

  // Get total purchases from this vendor
  const totalPurchases = await Purchase.aggregate([
    { $match: { supplierName: vendorName } },
    { $group: { _id: null, totalAmount: { $sum: "$totalPurchaseAmount" } } }
  ]);
  res.status(200).json(
    new ApiResponse(
      200,
      {
        statements,
        vendor: vendor
          ? {
              vendorName: vendor.vendorName,
              balance: vendor.balance,
              contact1: vendor.contact1,
            }
          : null,
        totalPurchases: totalPurchases.length > 0 ? totalPurchases[0].totalAmount : 0,
      },
      "Vendor statements fetched successfully"
    )
  );
});
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import Sales from "../models/sales.js";
import Purchase from "../models/purchase.js";
import SalePerItem from "../models/salePerItemSchema.js";

export const generateReport = asyncHandler(async (req, res) => {
  let { type, fromDate, toDate, contact1, isPaid, productName, personName } =
    req.query;
  // Validate type
  if (!type || (type !== "sales" && type !== "purchase")) {
    throw new ApiError(
      400,
      "Invalid report type. Must be 'sales' or 'purchase'."
    );
  }

  // Select the  model and date field
  const model = type === "sales" ? Sales : Purchase;
  const dateField = type === "sales" ? "dateOfSale" : "dateOfPurchase";

  // Convert dates to valid MongoDB date format
  const convertToUTC = (dateString) => new Date(dateString);
  let query = {};

  // Date range filter
  if (fromDate && toDate) {
    query[dateField] = {
      $gte: convertToUTC(fromDate),
      $lte: convertToUTC(toDate),
    };
  } else if (fromDate) {
    query[dateField] = { $gte: convertToUTC(fromDate) };
  } else if (toDate) {
    query[dateField] = { $lte: convertToUTC(toDate) };
  }

  if (contact1) {
    if (type === "sales") {
      query.contact1 = contact1;
    } else if (type === "purchase") {
      query.contact1 = contact1;
    }
  }

  if (personName && type === "sales") {
    query.customerName = { $regex: new RegExp(`^${personName}$`, "i") };;
  }
  if (personName && type === "purchase") {
    query.supplierName = { $regex: new RegExp(`^${personName}$`, "i") };;
  }

  if (type === "sales" && productName) {
    query.productName = productName;
  }

  // Paid/unpaid filter
  if (isPaid !== undefined) {
    query.isPaid = isPaid === "true";
  }
  try {
    const sortField = type === "purchase" ? "purchaseInvoiceNumber" : dateField;

    // If productName is provided, fetch from SalePerItem or Purchase model
    if (type === "sales" && productName) {
      const data = await SalePerItem.find(query).sort({ [sortField]: -1 });
      return res
        .status(200)
        .json(new ApiResponse(200, data, "Report generated successfully"));
    }

    // If productName is provided for purchase, fetch from Purchase model
    if (type === "purchase" && productName) {
      const data = await Purchase.find({
        ...query,
        "items.productName": productName,
      }).sort({ [sortField]: -1 });

      return res
        .status(200)
        .json(new ApiResponse(200, data, "Report generated successfully"));
    }

    // Fetch from the main sales/purchase model

    const data = await model.find(query).sort({ createdAt: -1 });
    if (!data.length) {
      return res
        .status(404)
        .json(
          new ApiResponse(404, [], "No records found for the given filters.")
        );
    }

    res
      .status(200)
      .json(new ApiResponse(200, data, "Report generated successfully"));
  } catch (error) {
    throw new ApiError(500, "Failed to generate report");
  }
});

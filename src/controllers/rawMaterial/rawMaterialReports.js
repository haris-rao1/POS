import { asyncHandler } from "../../utils/asyncHandler.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { ApiError } from "../../utils/ApiError.js";
import rawItemPurchase from "../../models/rawMaterial/rawItemPurchase.js";

export const getRawMaterialPurchaseReport = asyncHandler(async (req, res) => {
  let { type, fromDate, toDate, contact1, isPaid, productName, supplierName } =
    req.query;
  // Validate type
  if (!type || (type !== "sales" && type !== "purchase")) {
    throw new ApiError(
      400,
      "Invalid report type. Must be 'sales' or 'purchase'."
    );
  }

  // Select the  model and date field
  const model = rawItemPurchase;
  const dateField = "dateOfrawItemPurchase";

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
      query.contact1 = contact1;
    }
  if (supplierName && type === "purchase") {
    query.supplierName = { $regex: new RegExp(`^${supplierName}$`, "i") };;
  }


  // Paid/unpaid filter
  if (isPaid !== undefined) {
    query.isPaid = isPaid === "true";
  }
  try {
    const sortField = dateField;
    if (type === "purchase" && productName) {
      const data = await rawItemPurchase.find({
        ...query,
        "items.productName": { $regex: new RegExp(productName, "i") },
      }).sort({ [sortField]: -1 });

      return res
        .status(200)
        .json(new ApiResponse(200, data, "Report generated successfully"));
    }

    // Fetch from the main sales/purchase model
    const data = await model.find(query).sort({ [sortField]: -1 });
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
    console.log(error)
    throw new ApiError(500, "Failed to generate report");
  }
});

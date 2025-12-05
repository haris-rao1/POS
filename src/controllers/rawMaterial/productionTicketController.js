import { asyncHandler } from "../../utils/asyncHandler.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { ApiError } from "../../utils/ApiError.js";
import ProductionTicket from "../../models/rawMaterial/productionTicket.js";
import rawItemStock from "../../models/rawMaterial/rawItemStock.js";
import Stock from "../../models/stock.js";

// Create a new production ticket (pending status)
export const createProductionTicket = asyncHandler(async (req, res, next) => {
  try {
    const { targetProduct, rawMaterials, notes } = req.body;

    if (!targetProduct || !targetProduct.productName || !targetProduct.totalSubQuantity) {
      return next(new ApiError(400, "Target product details are required."));
    }

    if (!rawMaterials || !Array.isArray(rawMaterials) || rawMaterials.length === 0) {
      return next(new ApiError(400, "At least one raw material is required."));
    }

    // Validate raw material availability
    for (const material of rawMaterials) {
      const stockItem = await rawItemStock.findOne({ productName: material.productName.trim() });
      if (!stockItem) {
        return next(new ApiError(400, `Raw material "${material.productName}" not found in stock.`));
      }
      if (stockItem.totalSubQuantity < material.totalSubQuantity) {
        return next(
          new ApiError(
            400,
            `Insufficient stock for "${material.productName}". Available: ${stockItem.totalSubQuantity}, Required: ${material.totalSubQuantity}`
          )
        );
      }
    }

    // Calculate total raw material cost
    let totalRawMaterialCost = 0;
    for (const material of rawMaterials) {
      const stockItem = await rawItemStock.findOne({ productName: material.productName.trim() });
      material.costPriceSubUnit = stockItem.costPriceSubUnit || 0;
      totalRawMaterialCost += material.costPriceSubUnit * material.totalSubQuantity;
    }

    // Calculate cost per sub-unit for target product
    const costPerSubUnit = totalRawMaterialCost / targetProduct.totalSubQuantity;

    const newTicket = new ProductionTicket({
      targetProduct: {
        ...targetProduct,
        costPriceSubUnit: Math.ceil(costPerSubUnit),
        salePrice1SubUnit: targetProduct.salePrice1SubUnit || 0,
        salePrice2SubUnit: targetProduct.salePrice2SubUnit || 0,
        salePrice3SubUnit: targetProduct.salePrice3SubUnit || 0,
        salePrice4SubUnit: targetProduct.salePrice4SubUnit || 0,
        salePrice5SubUnit: targetProduct.salePrice5SubUnit || 0,
      },
      rawMaterials: rawMaterials.map((m) => ({
        productName: m.productName,
        quantity: m.quantity,
        primaryUnit: m.primaryUnit || "",
        secondaryUnit: m.secondaryUnit || "",
        conversionRate: m.conversionRate || 1,
        totalSubQuantity: m.totalSubQuantity,
        costPriceSubUnit: m.costPriceSubUnit || 0,
      })),
      totalRawMaterialCost,
      notes,
      createdBy: req.user?.userName || "Unknown",
      status: "pending",
    });

    await newTicket.save();

    res.status(201).json(
      new ApiResponse(201, newTicket, "Production ticket created successfully. Awaiting confirmation.")
    );
  } catch (error) {
    console.error(error);
    return next(new ApiError(500, error.message || "Failed to create production ticket."));
  }
});

// Get all pending production tickets
export const getPendingTickets = asyncHandler(async (req, res, next) => {
  try {
    const tickets = await ProductionTicket.find({ status: "pending" }).sort({ createdAt: -1 });
    res.status(200).json(new ApiResponse(200, tickets, "Pending tickets fetched successfully."));
  } catch (error) {
    return next(new ApiError(500, "Failed to fetch pending tickets."));
  }
});

// Get all production tickets (with optional status filter)
export const getAllTickets = asyncHandler(async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};
    const tickets = await ProductionTicket.find(filter).sort({ createdAt: -1 });
    res.status(200).json(new ApiResponse(200, tickets, "Tickets fetched successfully."));
  } catch (error) {
    return next(new ApiError(500, "Failed to fetch tickets."));
  }
});

// Get specific ticket by ticket number
export const getTicketByNumber = asyncHandler(async (req, res, next) => {
  try {
    const { ticketNumber } = req.params;
    const ticket = await ProductionTicket.findOne({ ticketNumber: Number(ticketNumber) });
    
    if (!ticket) {
      return next(new ApiError(404, "Production ticket not found."));
    }
    
    res.status(200).json(new ApiResponse(200, ticket, "Ticket fetched successfully."));
  } catch (error) {
    return next(new ApiError(500, "Failed to fetch ticket."));
  }
});

// Confirm production ticket - deduct raw materials, add to finished stock
export const confirmProductionTicket = asyncHandler(async (req, res, next) => {
  try {
    const { ticketNumber } = req.params;
    const { salePrice1SubUnit, salePrice2SubUnit, salePrice3SubUnit, salePrice4SubUnit, salePrice5SubUnit } = req.body;
    
    const ticket = await ProductionTicket.findOne({ ticketNumber: Number(ticketNumber) });
    
    if (!ticket) {
      return next(new ApiError(404, "Production ticket not found."));
    }
    
    if (ticket.status !== "pending") {
      return next(new ApiError(400, `Ticket is already ${ticket.status}.`));
    }

    // Validate that at least salePrice1 is provided
    if (!salePrice1SubUnit || salePrice1SubUnit <= 0) {
      return next(new ApiError(400, "Sale Price 1 is required and must be greater than 0."));
    }

    // Re-validate raw material availability before confirming
    for (const material of ticket.rawMaterials) {
      const stockItem = await rawItemStock.findOne({ productName: material.productName.trim() });
      if (!stockItem) {
        return next(new ApiError(400, `Raw material "${material.productName}" no longer exists in stock.`));
      }
      if (stockItem.totalSubQuantity < material.totalSubQuantity) {
        return next(
          new ApiError(
            400,
            `Insufficient stock for "${material.productName}". Available: ${stockItem.totalSubQuantity}, Required: ${material.totalSubQuantity}`
          )
        );
      }
    }

    // Deduct raw materials from rawItemStock
    for (const material of ticket.rawMaterials) {
      await rawItemStock.updateOne(
        { productName: material.productName.trim() },
        { $inc: { totalSubQuantity: -material.totalSubQuantity } }
      );
    }

    // Add target product to main Stock (with weighted average cost)
    const existingStock = await Stock.findOne({ productName: ticket.targetProduct.productName });
    
    let newAverageCostPrice = ticket.targetProduct.costPriceSubUnit;
    
    if (existingStock) {
      const oldQty = Number(existingStock.totalSubQuantity) || 0;
      const oldRate = Number(existingStock.costPriceSubUnit) || 0;
      const newQty = ticket.targetProduct.totalSubQuantity;
      const newRate = ticket.targetProduct.costPriceSubUnit;
      
      const totalOldValue = oldQty * oldRate;
      const totalNewValue = newQty * newRate;
      
      newAverageCostPrice = (totalOldValue + totalNewValue) / (oldQty + newQty);
    }

    await Stock.findOneAndUpdate(
      { productName: ticket.targetProduct.productName },
      {
        $inc: { totalSubQuantity: ticket.targetProduct.totalSubQuantity },
        $set: {
          primaryUnit: ticket.targetProduct.primaryUnit,
          secondaryUnit: ticket.targetProduct.secondaryUnit || "",
          conversionRate: ticket.targetProduct.conversionRate || 1,
          costPriceSubUnit: Math.ceil(newAverageCostPrice),
          salePrice1SubUnit: Number(salePrice1SubUnit) || 0,
          salePrice2SubUnit: Number(salePrice2SubUnit) || 0,
          salePrice3SubUnit: Number(salePrice3SubUnit) || 0,
          salePrice4SubUnit: Number(salePrice4SubUnit) || 0,
          salePrice5SubUnit: Number(salePrice5SubUnit) || 0,
        },
      },
      { upsert: true, new: true }
    );

    // Update ticket with sale prices and status
    ticket.targetProduct.salePrice1SubUnit = Number(salePrice1SubUnit) || 0;
    ticket.targetProduct.salePrice2SubUnit = Number(salePrice2SubUnit) || 0;
    ticket.targetProduct.salePrice3SubUnit = Number(salePrice3SubUnit) || 0;
    ticket.targetProduct.salePrice4SubUnit = Number(salePrice4SubUnit) || 0;
    ticket.targetProduct.salePrice5SubUnit = Number(salePrice5SubUnit) || 0;
    ticket.status = "confirmed";
    ticket.confirmedBy = req.user?.userName || "Unknown";
    ticket.confirmedAt = new Date();
    await ticket.save();

    res.status(200).json(
      new ApiResponse(200, ticket, "Production confirmed! Raw materials deducted and finished product added to stock.")
    );
  } catch (error) {
    console.error(error);
    return next(new ApiError(500, error.message || "Failed to confirm production ticket."));
  }
});

// Cancel production ticket
export const cancelProductionTicket = asyncHandler(async (req, res, next) => {
  try {
    const { ticketNumber } = req.params;
    
    const ticket = await ProductionTicket.findOne({ ticketNumber: Number(ticketNumber) });
    
    if (!ticket) {
      return next(new ApiError(404, "Production ticket not found."));
    }
    
    if (ticket.status !== "pending") {
      return next(new ApiError(400, `Cannot cancel. Ticket is already ${ticket.status}.`));
    }

    ticket.status = "cancelled";
    await ticket.save();

    res.status(200).json(new ApiResponse(200, ticket, "Production ticket cancelled."));
  } catch (error) {
    return next(new ApiError(500, "Failed to cancel production ticket."));
  }
});

// Delete production ticket (only pending or cancelled)
export const deleteProductionTicket = asyncHandler(async (req, res, next) => {
  try {
    const { ticketNumber } = req.params;
    
    const ticket = await ProductionTicket.findOne({ ticketNumber: Number(ticketNumber) });
    
    if (!ticket) {
      return next(new ApiError(404, "Production ticket not found."));
    }
    
    if (ticket.status === "confirmed") {
      return next(new ApiError(400, "Cannot delete confirmed tickets."));
    }

    await ProductionTicket.deleteOne({ ticketNumber: Number(ticketNumber) });

    res.status(200).json(new ApiResponse(200, null, "Production ticket deleted."));
  } catch (error) {
    return next(new ApiError(500, "Failed to delete production ticket."));
  }
});

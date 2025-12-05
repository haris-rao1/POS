import cron from "node-cron";
import StockHistory from "../models/stockHistory.js";
import Stock from "../models/stock.js";

cron.schedule('0 1 * * *', async () => {
    try {
        const today = new Date();
        // Correct Mongoose query
        const expiryStock = await StockHistory.find({
            expiryDate: { $lte: today },
            isExpired: false,
            remainingQuantity: { $gt: 0 }
        });
        for (const stock of expiryStock) {
            stock.isExpired = true;
            await stock.save();
            await Stock.findOneAndUpdate(
                { productName: stock.productName },
                { $inc: { totalSubQuantity: -stock.remainingQuantity } }
            );
        }
    } catch (error) {
        console.error("Error during expiry check:", error);
    }
});
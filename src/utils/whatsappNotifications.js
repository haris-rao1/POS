import twilio from "twilio";
import dotenv from "dotenv";

dotenv.config();

const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

export const sendWhatsAppNotification = async (productName, totalPieceQuantity) => {
  try {
    await client.messages.create({
      body: `⚠️ Low Stock Alert By Al-Bashar! The product "${productName}" has only ${totalPieceQuantity} pieces left. Please restock it.`,
      from: "whatsapp:+14155238886", // Twilio sandbox number
      to: "whatsapp:+923288090047" // Your registered WhatsApp number
    });
  } catch (error) {
    console.error("Error sending WhatsApp message:", error);
  }
};
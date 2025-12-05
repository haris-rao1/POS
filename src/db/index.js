import mongoose from 'mongoose';
import { DB_NAME } from '../constants.js';
import dotenv from 'dotenv';

dotenv.config();
 
// Define the async function for connecting to the database
const connectDB = async () => {
  try {
  await mongoose.connect(`${process.env.MONGODB_URI}/${DB_NAME}`); 
  } catch (error) { 
    console.log("MongoDB Connection error", error);
    process.exit(1);
  }
}; 
// Export the function as the default export
export default connectDB;
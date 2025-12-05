import mongoose from "mongoose";
const rawItemPurchaseInvoiceCounterSchema=new mongoose.Schema({
    name:{
        type:String,
        required:true,
        unique:true,
    },
    seq:{
        type:Number,
        default:5400 
    },
}
)
const rawItemPurchaseInvoiceCounter= mongoose.model('rawItemPurchaseInvoiceCounter', rawItemPurchaseInvoiceCounterSchema);
export default rawItemPurchaseInvoiceCounter; 
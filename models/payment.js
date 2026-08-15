import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
{
    reservationId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Reservation",
        required:true,
        unique: true,
        index: true,
    },

    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true,
        index:true,
    },

    amount:{
        type:Number,
        required:true,
        min:1,
    },

    currency:{
        type:String,
        default:"INR"
    },

    provider:{
        type:String,
        default:"RAZORPAY"
    },

    razorpayOrderId:{
        type:String,
        required:true,
        unique:true,
        index:true,
    },

    razorpayPaymentId:{
        type: String,
        default: null,
        index: true,
    },

    razorpaySignature:{
        type: String,
        default: null,
    },

    status:{
        type:String,
        enum:[
            "PENDING",
            "SUCCESS",
            "FAILED",
            "REFUNDED"
        ],
        default:"PENDING"
    },

    paidAt:{
        type:Date,
        default:null,
    },

    refundedAt:Date,

    refundId:String
},
{
    timestamps:true
});

export default mongoose.model("Payment",paymentSchema);
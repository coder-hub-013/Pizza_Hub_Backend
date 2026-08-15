import mongoose from "mongoose";
const Schema = mongoose.Schema;

const addressSchema = new Schema({
    user_id : {
        type:mongoose.Schema.Types.ObjectId,
        ref:'User',
        required:true,
        index:true,
    },
    name:{
        type:String,
        required:true,
    },
    mobileNumber:{
        type:Number,
        required:true,
    },
    houseNo:{
        type:String,
        required:true,
    },
    street:{
        type:String,
        required:true,
    },
    landmark:{
        type:String,
        required:true,
    },
    city:{
        type:String,
        required:true,
    },
    state:{
        type:String,
        required:true,
    },
    country:{
        type:String,
        required:true,
    },
    zipCode:{
        type:String,
        required:true,
    },
    addressType:{
        type:String,
        required:true,
    },    
});

export default mongoose.model("Address",addressSchema);
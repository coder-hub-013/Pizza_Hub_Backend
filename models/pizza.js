import mongoose from "mongoose";
const Schema = mongoose.Schema;

const pizzaSchema = new Schema({
    name:{
        type:String,
        unique:true,
        trim:true,
    },
    description: String,
    image:{
        type:String,
        // required:true,
    },
    base:{
        type:Schema.Types.ObjectId,
        ref:'Inventory',
    },
    sauce:{
        type:Schema.Types.ObjectId,
        ref:'Inventory',
    },
    cheese:{
        type:Schema.Types.ObjectId,
        ref:'Inventory',
    },
    vegetables:[
        {
            type:Schema.Types.ObjectId,
            ref:'Inventory',
        }
    ],
    price:{
        type:Number,
        required:true,
    },
    isAvailable:{
        type:Boolean,
        required:true,
    },
},{
    timestamps:true,
})

export default mongoose.model('Pizza',pizzaSchema);
import mongoose from "mongoose";
const Schema = mongoose.Schema;

const userProfile = new Schema({
    userId:{
        type:Schema.Types.ObjectId,
        ref:'User',
    },
    firstName:String,
    lastName:String,
    phone:String,
    addresses:[
        {
            type:Schema.Types.ObjectId,
            ref:'Address',
        }
    ]
});

export default mongoose.model('UserProfile',userProfile);
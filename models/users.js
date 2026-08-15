import mongoose from "mongoose";
const Schema = mongoose.Schema;

const usersSchema = new Schema({
    email:{
        type:String,
        required:true,
        unique:true
    },
    password:{
        type:String,
        required:true
    },
    role:{
        type:String,
        enum:[
            "USER",
            "ADMIN"
        ],
        default:'USER'
    },
    isEmailVerified:{
        type:Boolean,
        default:false,
    },
    status:{
        type:String,
        enum:[
            "ACTIVE",
            "INACTIVE",
            "BLOCKED"
        ],
        default:'ACTIVE'
    },
    verificationToken:{
        type:String,
        default:null
    },
    verificationTokenExpires:{
        type:Date,
        default:null,
    },
    resetPasswordToken:{
        type:String,
        default:null,
    },
    resetPasswordExpires:{
        type:Date,
        default:null,
    },
},{
    timestamps:true
});

const User = mongoose.model('User',usersSchema);
export default User;
import jwt from "jsonwebtoken";
import User from "../models/users.js";

const authMiddleware = async (req, res, next) => {
    try {
        const token = req.cookies.jwt;
        if (!token) {
            return res.status(401).json({success:false, message: "You are not login" });
        }
        const decode = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decode.id);
        if (!user) {
            return res.status(401).json({
                success:false, 
                message: "User not found",
            });
        }
        if (!user.isEmailVerified) {
            return res.status(401).json({
                success:false, 
                message: "Please verify your email before start.",
            });
        }
        req.user = decode;
        next();
    } catch (error) {
        console.log(error)
        return res.status(401).json({success:false,  message: "Invalid or Expired Token" });
    }
};
export default authMiddleware;

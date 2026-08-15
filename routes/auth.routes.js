import { Router } from "express";
import { forgot_password, login, logout, register, reset_password, verify_token } from "../controllers/auth.controller.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.post('/logout',logout);
router.post("/forgot-password",forgot_password);
router.post("/reset-password/:token",reset_password);
router.get("/verification-link/:token",verify_token);


export default router;
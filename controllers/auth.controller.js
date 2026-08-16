import dotenv from "dotenv";
dotenv.config();
import crypto from "crypto";
import bcrypt from "bcryptjs";
import cookieParser from "cookie-parser";

import UserProfiles from "../models/userProfiles.js";
import User from "../models/users.js";
import generateToken from "../utiles/generateToken.js";

import { BrevoClient } from "@getbrevo/brevo";
const brevo = new BrevoClient({
    apiKey: process.env.BREVO_API_KEY,
});
export const register = async (req, res) => {
    try {
        if (
            req.body.data.password &&
            req.body.data.firstName &&
            req.body.data.lastName &&
            req.body.data.email &&
            req.body.data.password
        ) {
            const emailExist = await User.findOne({ email: req.body.data.email });
            if (emailExist) {
                return res.status(500).json({ message: "Email already exist" });
            } else {
                const token = crypto.randomBytes(32).toString("hex");

                const hashSalt = await bcrypt.genSalt(10);
                const newPassword = await bcrypt.hash(req.body.data.password, hashSalt);
                const newUser = await User({
                    email: req.body.data.email,
                    password: newPassword,
                    isEmailVerified:true
                    // verificationToken: token,
                    // verificationTokenExpires: new Date(Date.now() + 5 * 60 * 1000),
                });
                const savedUser = await newUser.save();
                const savedUserProfile = await UserProfiles.create({
                    userId: newUser._id,
                    firstName: req.body.data.firstName,
                    lastName: req.body.data.lastName,
                    phone: req.body.data.phone,
                });
                return res
                    .status(200)
                    .json({ message: "Verification link send successfully vie email" });

                const verifyLink = `https://pizza-hub-backend-10ya.onrender.com/router/auth/verification-link/${token}`;

                const html = `
                    <div style="
                        font-family: Arial, sans-serif;
                        max-width: 600px;
                        margin: auto;
                        padding: 30px;
                        border: 1px solid #ddd;
                        border-radius: 10px;
                    ">

                        <h2 style="color: #f97316;">
                            Verify Your Email 🍕
                        </h2>

                        <p>
                            Welcome to Pizza Delivery.
                        </p>

                        <p>
                            Please verify your email address
                            by clicking the button below.
                        </p>

                        <a
                            href="${verifyLink}"
                            style="
                                display: inline-block;
                                padding: 12px 20px;
                                background-color: #f97316;
                                color: white;
                                text-decoration: none;
                                border-radius: 6px;
                                font-weight: bold;
                            "
                        >
                            Verify Email
                        </a>

                        <p style="margin-top: 25px; color: #777;">
                            If you did not create this account,
                            you can safely ignore this email.
                        </p>

                    </div>
                `;

                const result =
                    await brevo.transactionalEmails.sendTransacEmail({

                        sender: {
                            email: process.env.BREVO_SENDER_EMAIL,
                            name: "Pizza Delivery",
                        },

                        to: [
                            {
                                email: req.body.data.email,
                                name: `${req.body.data.firstName} ${req.body.data.lastName}`,
                            },
                        ],

                        subject: "Verify Your Pizza Delivery Account",

                        htmlContent: html,

                    });
                console.log(result,'bervo result')
                return res
                    .status(200)
                    .json({ message: "Verification link send successfully vie email" });
            }
        } else {
            return res.status(500).json({ message: "bad request" });
        }
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Something Went Wrong" });
    }
};

export const login = async (req, res) => {
    try {
        if (req.body.data.email && req.body.data.password) {
            const userExist = await User.findOne({ email: req.body.data.email });
            if (!userExist) {
                return res.status(500).json({ message: "Email not found" });
            }


            if (!userExist.isEmailVerified) {

                if (
                    userExist.verificationToken &&
                    userExist.verificationTokenExpires &&
                    userExist.verificationTokenExpires > new Date()
                ) {
                    return res.status(400).json({
                        message: "Verification link already sent. Please check your email."
                    });
                }
                const token = crypto.randomBytes(32).toString("hex");

                const savedUser = await User.findOneAndUpdate(
                    { email: req.body.data.email },
                    {
                        verificationToken: token,
                        verificationTokenExpires: new Date(Date.now() + 5 * 60 * 1000),
                    },
                    { returnDocument: "after" },
                );

                if (savedUser.verificationTokenExpires < new Date()) {
                    return res.status(400).json({
                        message: "Verification token has expired",
                    });
                }
                console.log(token)

                const verifyLink = `https://pizza-hub-backend-10ya.onrender.com/router/auth/verification-link/${token}`;

                  console.log(verifyLink)
                const html = `
                    <div style="
                        font-family: Arial, sans-serif;
                        max-width: 600px;
                        margin: auto;
                        padding: 30px;
                        border: 1px solid #ddd;
                        border-radius: 10px;
                    ">

                        <h2 style="color: #f97316;">
                            Verify Your Email 🍕
                        </h2>

                        <p>
                            Welcome to Pizza Delivery.
                        </p>

                        <p>
                            Please verify your email address
                            by clicking the button below.
                        </p>

                        <a
                            href="${verifyLink}"
                            style="
                                display: inline-block;
                                padding: 12px 20px;
                                background-color: #f97316;
                                color: white;
                                text-decoration: none;
                                border-radius: 6px;
                                font-weight: bold;
                            "
                        >
                            Verify Email
                        </a>

                        <p style="margin-top: 25px; color: #777;">
                            If you did not create this account,
                            you can safely ignore this email.
                        </p>

                    </div>
                `;


                console.log(
    "Brevo API key exists:",
    !!process.env.BREVO_API_KEY
);

console.log(
    "Brevo API key length:",
    process.env.BREVO_API_KEY?.length
);

                console.log(
    "Brevo API key :",
    process.env.BREVO_API_KEY
);

console.log(
    "Brevo API key prefix:",
    process.env.BREVO_API_KEY?.substring(0, 8)
);
                const result =
                    await brevo.transactionalEmails.sendTransacEmail({

                        sender: {
                            email: process.env.BREVO_SENDER_EMAIL,
                            name: "Pizza Delivery",
                        },

                        to: [
                            {
                                email: req.body.data.email,
                                name: `${req.body.data.firstName} ${req.body.data.lastName}`,
                            },
                        ],

                        subject: "Verify Your Pizza Delivery Account",

                        htmlContent: html,

                    });

                console.log("brevo result",  result);
                return res.status(200).json({
                    message: "Verification link send successfully vie email",
                });
            }
            const comparePassword = await bcrypt.compare(
                req.body.data.password,
                userExist.password,
            );
            if (comparePassword) {
                const token = generateToken({
                    id: userExist._id,
                    role: userExist.role,
                });
                res.cookie("jwt", token, {
                    httpOnly: true,
                    secure: true,
                    sameSite: "none",
                    maxAge: 7 * 24 * 60 * 60 * 1000,
                });
                return res
                    .status(200)
                    .json({ message: "Login Successfully", role: userExist.role });
            } else {
                res.status(401).json({ message: "Check email or Password" });
            }
        } else {
            return res.status(500).json({ message: "bad request" });
        }
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Something Went Wrong" });
    }
};

export const logout = async (req, res) => {
    try {

        res.clearCookie("jwt", {
            httpOnly: true,
            secure: true,
            sameSite: "none",
        });

        return res.status(200).json({
            success: true,
            message: "Logout successful",
        });

    } catch (error) {

        console.error("Logout error:", error);

        return res.status(500).json({
            success: false,
            message: "Logout failed",
        });
    }
}

export const forgot_password = async (req, res) => {
    return res.status(400).json({success:false,message:"Email service currently unavailable"});
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email is required",
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase(),
        });

        if (!user) {
            return res.status(200).json({
                success: true,
                message: "If this email exists, a password reset link has been sent.",
            });
        }

        const token = crypto.randomBytes(32).toString("hex");

        const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

        user.resetPasswordToken = token;

        user.resetPasswordExpires = expiresAt;

        await user.save();

        const resetLink =
            `https://pizza-hub-v3qx.onrender.com/reset-password/${token}`;


        const html = `
    <div style="
        font-family: Arial, sans-serif;
        max-width: 600px;
        margin: auto;
        padding: 30px;
        border: 1px solid #ddd;
        border-radius: 10px;
    ">

        <h2 style="color: #f97316;">
            Reset Your Password 🍕
        </h2>

        <p>
            We received a request to reset
            your Pizza Delivery account password.
        </p>

        <p>
            This link will expire in
            <strong>10 minutes</strong>.
        </p>

        <a
            href="${resetLink}"
            style="
                display: inline-block;
                padding: 12px 20px;
                background-color: #f97316;
                color: #ffffff;
                text-decoration: none;
                border-radius: 6px;
                font-weight: bold;
            "
        >
            Reset Password
        </a>

        <p style="
            margin-top: 25px;
            color: #777;
            font-size: 14px;
        ">
            If you did not request a password reset,
            you can safely ignore this email.
        </p>

    </div>
`;


        const result =
            await brevo.transactionalEmails.sendTransacEmail({

                sender: {
                    email: process.env.BREVO_SENDER_EMAIL,
                    name:
                        process.env.BREVO_SENDER_NAME ||
                        "Pizza Delivery",
                },

                to: [
                    {
                        email: email,
                    },
                ],

                subject: "Reset Your Password",

                htmlContent: html,

            });


        console.log("Reset email:", result);


        return res.status(200).json({

            success: true,

            message:
                "If this email exists, a password reset link has been sent.",

        });
    } catch (error) {
        console.error("Forgot Password Error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong",
        });
    }
};

export const reset_password = async (req, res) => {
    return res.status(400).json({success:false,message:"Email service currently unavailable"});
    try {
        const { token } = req.params;

        const { password } = req.body;

        console.log(password, token);
        if (!password) {
            return res.status(400).json({
                success: false,
                message: "Password is required",
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 6 characters",
            });
        }

        const user = await User.findOne({
            resetPasswordToken: token,

            resetPasswordExpires: {
                $gt: new Date(),
            },
        });

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired reset link",
            });
        }
        const hashedPassword = await bcrypt.hash(password, 10);

        user.password = hashedPassword;
        user.resetPasswordToken = null;

        user.resetPasswordTokenExpires = null;

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Password reset successfully",
        });
    } catch (error) {
        console.error("Reset Password Error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong",
        });
    }
}

export const verify_token = async (req, res) => {
    return res.status(400).json({success:false,message:"Email service currently unavailable"});
    try {
        const { token } = req.params;

        const user = await User.findOne({
            verificationToken: token,
            verificationTokenExpires: {
                $gt: new Date(),
            },
        });

        if (!user) {
            return res.redirect("https://pizza-hub-v3qx.onrender.com/email-verified?status=failed");
        }

        user.isEmailVerified = true;

        user.verificationToken = null;

        user.verificationTokenExpires = null;

        await user.save();

        console.log("Email verified successfully:", user.email);

        return res.redirect("https://pizza-hub-v3qx.onrender.com/email-verified?status=success");
    } catch (error) {
        console.error("Email Verification Error:", error);
        return res.redirect("https://pizza-hub-v3qx.onrender.com/email-verified?status=failed");
    }
}

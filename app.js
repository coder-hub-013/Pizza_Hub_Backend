import dotenv from "dotenv";
dotenv.config();

import './utiles/lowStockJob.js'

import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import cookieParser from "cookie-parser";
import http from "http";
import { Server } from "socket.io";

const app = express();
//mongodb
const Mongo_URL = process.env.ATLAS_URL;
main()
    .then(() => {
        console.log("Connected To DB");
    })
    .catch((err) => {
        console.log(err);
    });

async function main() {
    await mongoose.connect(Mongo_URL);
};



const PORT = process.env.PORT || 5000;
const corsOptions = {
    origin: "https://pizza-hub-v3qx.onrender.com",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
};
app.use(cors(corsOptions));
app.use(express.json());
app.use(cookieParser());

import authRoutes from './routes/auth.routes.js'
import adminRoutes from './routes/admin.routes.js';
import userRoutes from './routes/user.routes.js';
import authMiddleware from "./middleware/authMiddleware.js";
import roleMiddleware from "./middleware/roleMiddleware.js";


app.get("/router/protectedroute", authMiddleware, (req, res) => {
    return res
        .status(200)
        .json({ message: "Protected Route Accessed", user: req.user });
});

// socket =>
const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "https://pizza-hub-v3qx.onrender.com",
        credentials: true,
        methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    },
});

app.use((req, res, next) => {
    req.io = io;
    next();
});

io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    // User joins their order room
    socket.on("joinOrderRoom", (orderId) => {
        const roomName = `order:${orderId}`;

        socket.join(roomName);

        console.log(`${socket.id} joined ${roomName}`);
    });

    // User leaves order room
    socket.on("leaveOrderRoom", (orderId) => {
        const roomName = `order:${orderId}`;

        socket.leave(roomName);

        console.log(`${socket.id} left ${roomName}`);
    });

    socket.on("disconnect", () => {
        console.log("User disconnected:", socket.id);
    });
});

app.use('/router/auth', authRoutes);
app.use('/router/admin', authMiddleware,roleMiddleware('ADMIN'),adminRoutes);
app.use('/router/user',userRoutes);

server.listen(PORT, () => {
  console.log(`Server is ruuning on port ${PORT}`);
});

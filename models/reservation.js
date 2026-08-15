import mongoose from "mongoose";
import orderItemSchema from "./orderItemSchema.js";

const reservationItemSchema = new mongoose.Schema(
  {
    inventory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Inventory",
      required: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
  },
  { _id: false },
);

const reservationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    items: {
      type: [reservationItemSchema],
      required: true,
      validate: {
        validator: function (items) {
          return items.length > 0;
        },
        message: "Reservation must contain at least one inventory item",
      },
    },
    orderItems: {
      type: [orderItemSchema],

      required: true,

      validate: {
        validator: function (items) {
          return items.length > 0;
        },

        message: "Reservation must contain at least one order item",
      },
    },

    shippingAddress: {
      type: mongoose.Schema.Types.ObjectId,

      ref: "Address",

      required: true,
    },

    subtotal: {
      type: Number,

      required: true,

      min: 0,
    },

    gst: {
      type: Number,

      required: true,

      min: 0,
    },

    deliveryFee: {
      type: Number,

      required: true,

      min: 0,

      default: 0,
    },

    discount: {
      type: Number,

      required: true,

      min: 0,

      default: 0,
    },

    totalAmount: {
      type: Number,

      required: true,

      min: 0,
    },

    status: {
      type: String,
      enum: ["ACTIVE", "COMPLETED", "EXPIRED", "CANCELLED"],
      default: "ACTIVE",
      index: true,
    },

    expiresAt: {
      type: Date,
      required: true,
    },
    razorpayOrderId: {
      type: String,
      unique: true,
      default: null,
      index: true,
    },
    payment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Payment",
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

export default mongoose.model("Reservation", reservationSchema);

import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
    {
        pizza: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Pizza",
            default: null,
        },
        cartId: {
            type: String,
            required: true,
        },

        type: {
            type: String,
            enum: [
                "PREDEFINED",
                "CUSTOM",
            ],
            required: true,
        },

        name: {
            type: String,
            required: true,
            trim: true,
        },

        image: {
            type: String,
            default: null,
        },

        quantity: {
            type: Number,
            required: true,
            min: 1,
        },

        unitPrice: {
            type: Number,
            required: true,
            min: 0,
        },

        totalPrice: {
            type: Number,
            required: true,
            min: 0,
        },

        customPizza: {
            base: {
                inventory: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Inventory",
                    default: null,
                },

                name: {
                    type: String,
                    default: null,
                },
            },

            sauce: {
                inventory: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Inventory",
                    default: null,
                },

                name: {
                    type: String,
                    default: null,
                },
            },

            cheese: {
                inventory: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Inventory",
                    default: null,
                },

                name: {
                    type: String,
                    default: null,
                },
            },

            vegetables: [
                {
                    inventory: {
                        type: mongoose.Schema.Types.ObjectId,
                        ref: "Inventory",
                        required: true,
                    },

                    name: {
                        type: String,
                        required: true,
                    },
                },
            ],
        },
    },
    {
        _id: true,
    }
);

/*
==================================================
ORDER SCHEMA
==================================================
*/

const orderSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        reservation: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Reservation",
            required: true,
            unique: true,
            index: true,
        },
        payment: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Payment",
            required: true,
            unique: true,
            index: true,
        },

        items: {
            type: [orderItemSchema],
            required: true,

            validate: {
                validator: function (items) {
                    return items.length > 0;
                },

                message:
                    "Order must contain at least one item",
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

            enum: [
                "ORDER_RECEIVED",
                "IN_KITCHEN",
                "SENT_TO_DELIVERY",
                "DELIVERED",
                // "CANCELLED",
            ],

            default: "ORDER_RECEIVED",

            index: true,
        },
        deliveredAt: {
            type: Date,
            default: null,
        },
        gst: {
            type: Number,
            required: true,
            min: 0,
        }
        // cancellationReason: {
        //     type: String,
        //     default: null,
        // },

        // cancelledAt: {
        //     type: Date,
        //     default: null,
        // },
    },

    {
        timestamps: true,
    }
);
export default mongoose.model("Order", orderSchema);
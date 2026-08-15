import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
    {
        pizza: {
            type:
                mongoose.Schema.Types.ObjectId,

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


        /*
        ========================================
        BASIC SNAPSHOT
        ========================================
        */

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


        /*
        ========================================
        CUSTOM PIZZA SNAPSHOT
        ========================================
        */

        customPizza: {
            base: {
                inventory: {
                    type:
                        mongoose.Schema.Types.ObjectId,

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
                    type:
                        mongoose.Schema.Types.ObjectId,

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
                    type:
                        mongoose.Schema.Types.ObjectId,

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
                        type:
                            mongoose.Schema.Types.ObjectId,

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

export default orderItemSchema;
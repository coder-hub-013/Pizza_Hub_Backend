import crypto from "crypto";
import mongoose from "mongoose";

import Address from "../models/address.js";
import Inventory from "../models/inventory.js";
import Pizza from "../models/pizza.js";
import Payment from "../models/payment.js";
import Reservation from "../models/reservation.js";
import Order from "../models/order.js";
import { prepareCheckoutData } from "../utiles/prepareCheckoutData.js";
import { reserveInventory } from "../utiles/reserveInventory.js";
import razorpay from "../utiles/razorpay.js";
import { generateInvoicePDF } from "../utiles/generateInvoicePDF.js";


export const get_user_pizzas = async (req, res) => {
    try {
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 5;
        const skip = (page - 1) * limit;
        const pizza = await Pizza.find()
            .skip(skip)
            .limit(limit)
            .select("name description image price isAvailable");
        const total = await Pizza.countDocuments();
        res
            .status(200)
            .json({ success: true, pizzas: pizza, hasMore: skip + pizza.length < total });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "An error occurred while fetching products",
            error: error.message,
        });
    }
}

export const get_user_pizza_id = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID",
            });
        }
        const pizza = await Pizza.findById(req.params.id)
            .select(
                "name description base sauce cheese veggetables image price isAvailable",
            )
            .populate("base", "name")
            .populate("sauce", "name")
            .populate("cheese", "name")
            .populate("vegetables", "name");


        if (!pizza) {
            return res.status(500).json({ success: false, message: "Pizza Not Found" });
        }

        res.status(200).json({ success: false, pizza: pizza });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "An error occurred while fetching products",
            error: err.message,
        });
    }
}

export const get_user_all_inventory = async (req, res) => {
    try {
        const inventories = await Inventory.find({ isAvailable: true })
            .select("name category description price isAvailable")
            .lean();
        const result = {
            bases: inventories.filter((i) => i.category === "BASE"),
            sauces: inventories.filter((i) => i.category === "SAUCE"),
            cheeses: inventories.filter((i) => i.category === "CHEESE"),
            vegetables: inventories.filter((i) => i.category === "VEGETABLE"),
        };
        return res
            .status(200)
            .json({ success: true, message: "All Inventories", inventories: result });
    } catch (error) {
        console.log('Error in user controller get_user_all_inventory');
        return res.status(500).json({ success: false, message: 'Something went wrong' })
    }
}

export const get_user_address = async (req, res) => {
    try {
        const addresses = await Address.find({ user_id: req.user.id });
        return res.status(200).json(addresses);
    } catch (error) {
        console.log('Error in user controller', error)
        res.status(500).json({ success: false, message: 'Internal server down' });
    }
}

export const user_add_new_address = async (req, res) => {
    try {
        if (
            !req.body.data.fullName ||
            !req.body.data.phone ||
            !req.body.data.houseNo ||
            !req.body.data.street ||
            !req.body.data.landmark ||
            !req.body.data.city ||
            !req.body.data.state ||
            !req.body.data.country ||
            !req.body.data.pincode ||
            !req.body.data.tag
        ) {
            return res
                .status(400)
                .json({ success: false, message: "All required address fields are required" });
        }
        const address = await Address.create({
            user_id: req.user.id,
            name: req.body.data.fullName,
            mobileNumber: req.body.data.phone,
            houseNo: req.body.data.houseNo,
            street: req.body.data.street,
            landmark: req.body.data.landmark,
            city: req.body.data.city,
            state: req.body.data.state,
            country: req.body.data.country,
            zipCode: req.body.data.pincode,
            addressType: req.body.data.tag,
        });

        return res
            .status(200)
            .json({ status: true, message: "Address created successfully", address });
    } catch (error) {
        console.error("Create Address Error:", error);
        return res.status(500).json({ status: false, message: "Failed to create address" });
    }
}

export const user_latest_cart_data_on_checkout = async (req, res) => {
    try {
        const { items } = req.body;
        if (!items || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({ success: false, message: "No checkout items provided" });
        }
        const updatedItems = [];
        let subtotal = 0;

        for (const item of items) {
            if (item.type === "predefined") {
                const pizza = await Pizza.findById(item.pizzaId)
                    .populate("base")
                    .populate("sauce")
                    .populate("cheese")
                    .populate("vegetables");

                if (!pizza) {
                    return res.status(404).json({
                        success: false,
                        message: "Pizza not found.",
                    });
                }
                if (!pizza.isAvailable) {
                    return res.status(400).json({
                        success: false,
                        message: `${pizza.name} is currently unavailable`,
                    });
                }

                const quantity = Number(item.quantity);

                if (!Number.isInteger(quantity) || quantity <= 0) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid quantity",
                    });
                }

                const ingredients = [
                    pizza.base,

                    pizza.sauce,

                    pizza.cheese,

                    ...pizza.vegetables,
                ];

                const unavailableIngredient = ingredients.find(
                    (ingredient) =>
                        !ingredient ||
                        !ingredient.isAvailable ||
                        ingredient.stock - ingredient.reserved < quantity,
                );

                if (unavailableIngredient) {
                    return res.status(400).json({
                        success: false,
                        message: `${unavailableIngredient.name} is currently unavailable or does not have enough stock`,
                    });
                }
                const itemSubtotal = pizza.price * quantity;
                subtotal += itemSubtotal;

                updatedItems.push({
                    cartId: item.cartId,
                    type: "predefined",
                    pizzaId: pizza._id,
                    name: pizza.name,
                    description: pizza.description,
                    image: pizza.image,
                    price: pizza.price,
                    quantity,
                    subtotal: itemSubtotal,
                });

                /*
                  =================================
                  CUSTOM PIZZA
                  =================================
                  */
            } else if (item.type === "custom") {
                const baseId = item.customPizza.base._id;
                const sauceId = item.customPizza.sauce._id;
                const cheeseId = item.customPizza.cheese._id;
                const vegetableIds = item.customPizza.vegetables.map(
                    (vegetable) => vegetable._id,
                );

                const ingredientIds = [baseId, sauceId, cheeseId, ...vegetableIds];
                const ingredients = await Inventory.find({
                    _id: {
                        $in: ingredientIds,
                    },
                });

                if (ingredients.length !== ingredientIds.length) {
                    return res.status(400).json({
                        success: false,
                        message: "One or more ingredients not found",
                    });
                }

                const ingredientMap = new Map(
                    ingredients.map((ingredient) => [
                        ingredient._id.toString(),
                        ingredient,
                    ]),
                );

                const base = ingredientMap.get(baseId.toString());
                const sauce = ingredientMap.get(sauceId.toString());
                const cheese = ingredientMap.get(cheeseId.toString());
                const vegetables = vegetableIds.map((id) =>
                    ingredientMap.get(id.toString()),
                );

                const allIngredients = [base, sauce, cheese, ...vegetables];

                const requiredQuantity = Number(item.quantity);

                if (!Number.isInteger(requiredQuantity) || requiredQuantity <= 0) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid quantity",
                    });
                }
                const unavailable = allIngredients.find((ingredient) => {
                    if (!ingredient) return true;
                    return ingredient.stock - ingredient.reserved < requiredQuantity;
                });
                if (unavailable) {
                    return res.status(400).json({
                        success: false,
                        message: `${unavailable.name} is currently unavailable.`,
                    });
                }

                const customPrice =
                    base.price +
                    sauce.price +
                    cheese.price +
                    vegetables.reduce(
                        (total, vegetable) => total + vegetable.price,
                        0,
                    ) +
                    49;

                const quantity = Number(item.quantity);

                const itemSubtotal = customPrice * quantity;

                subtotal += itemSubtotal;

                updatedItems.push({
                    cartId: item.cartId,
                    image: item.image,
                    type: "custom",
                    name: "Custom Pizza",
                    price: customPrice,
                    quantity,
                    subtotal: itemSubtotal,
                    customPizza: {
                        base: {
                            _id: base._id,
                            name: base.name,
                            category: base.category,
                            price: base.price,
                            isAvailable: base.isAvailable,
                        },

                        sauce: {
                            _id: sauce._id,
                            name: sauce.name,
                            category: sauce.category,
                            price: sauce.price,
                            isAvailable: sauce.isAvailable,
                        },

                        cheese: {
                            _id: cheese._id,
                            name: cheese.name,
                            category: cheese.category,
                            price: cheese.price,
                            isAvailable: cheese.isAvailable,
                        },

                        vegetables: vegetables.map((vegetable) => ({
                            _id: vegetable._id,
                            name: vegetable.name,
                            category: vegetable.category,
                            price: vegetable.price,
                            isAvailable: vegetable.isAvailable,
                        })),
                    },
                });
            }
        }
        return res.status(200).json({
            message: "Latest Data send successfully with stock",
            items: updatedItems,
            subtotal,
        });
    } catch (error) {
        console.error("Checkout Preview Error:", error);
        return res
            .status(500)
            .json({ message: "Failed to generate checkout preview" });
    }
}

export const user_payment_create = async (req, res) => {
    try {
        const session = await mongoose.startSession();
        const userId = req.user.id;
        const { items, addressId, coupon } = req.body;

        if (!items || !Array.isArray(items) || items.length === 0) {
            return res
                .status(400)
                .json({ success: false, message: "No checkout items provided" });
        }

        if (!addressId) {
            return res
                .status(400)
                .json({ success: false, message: "Shipping address is required" });
        }
        session.startTransaction();

        const { inventoryRequirements, totalAmount, orderItems } = await prepareCheckoutData(items);

        if (!Number.isFinite(totalAmount) || totalAmount <= 0) {
            throw new Error("INVALID_TOTAL_AMOUNT");
        }

        const deliveryFee = totalAmount >= 500 ? 0 : 40;
        const gst = Math.round(totalAmount * 0.05);
        let couponDiscount = 0;
        if (coupon == "PIZZA100") {
            couponDiscount = 100;
        }

        const finalAmount = totalAmount + gst + deliveryFee - couponDiscount;

        if (!Number.isFinite(finalAmount) || finalAmount <= 0) {
            throw new Error("INVALID_FINAL_AMOUNT");
        }

        const amountInPaise = Math.round(finalAmount * 100);

        const reservedItems = await reserveInventory(
            inventoryRequirements,
            session,
        );

        const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

        const [reservation] = await Reservation.create(
            [
                {
                    user: userId,
                    items: reservedItems,
                    orderItems: orderItems,
                    shippingAddress: addressId,
                    subtotal: totalAmount,
                    gst: gst,
                    deliveryFee: deliveryFee,
                    discount: couponDiscount,
                    totalAmount: finalAmount,

                    status: "ACTIVE",

                    expiresAt,
                },
            ],
            {
                session,
            },
        );

        console.log("Reservation created:", reservation._id);

        const razorpayOrder = await razorpay.orders.create({
            amount: amountInPaise,
            currency: "INR",
            receipt: reservation._id.toString(),
            notes: {
                reservationId: reservation._id.toString(),
                userId: userId.toString(),
            },
        });

        console.log("Razorpay order created:", razorpayOrder.id);
        reservation.razorpayOrderId = razorpayOrder.id;
        await reservation.save({ session });

        const [payment] = await Payment.create(
            [
                {
                    reservationId: reservation._id,
                    userId,
                    amount: finalAmount,
                    currency: "INR",
                    provider: "RAZORPAY",
                    razorpayOrderId: razorpayOrder.id,
                    status: "PENDING",
                },
            ],
            { session },
        );

        console.log("Payment created:", payment._id);
        reservation.payment = payment._id;
        await reservation.save({ session });


        await session.commitTransaction();

        console.log("========== PAYMENT CREATE SUCCESS ==========");
        return res.status(200).json({
            success: true,
            checkoutData: {
                reservationId: reservation._id,
                paymentId: payment._id,
                razorpayOrderId: razorpayOrder.id,
                amount: razorpayOrder.amount,
                currency: razorpayOrder.currency,
                expiresAt: reservation.expiresAt,
            },
        });
    } catch (error) {
        if (session.inTransaction()) {
            await session.abortTransaction();
        }
        console.error("Payment Create Error:", error);
        return res
            .status(500)
            .json({ success: false, message: "Failed to create payment preview" });
    } finally {
        await session.endSession();
    }
}

export const user_payment_verify = async (req, res) => {
    try {
        const session = await mongoose.startSession();
        const userId = req.user.id;

        const { razorpay_order_id, razorpay_payment_id, razorpay_signature, } = req.body;

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return res.status(400).json({
                success: false,
                message: "Incomplete payment details",
            });
        }

        /*
    ========================================
    STEP 1
    Verify Razorpay Signature
    ========================================
    */

        const signatureBody = razorpay_order_id + "|" + razorpay_payment_id;

        const expectedSignature = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET).update(signatureBody).digest("hex");

        if (expectedSignature !== razorpay_signature) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment signature",
            });
        }

        /*
            ========================================
            STEP 2
            Start Transaction
            ========================================
            */

        session.startTransaction();

        /*
            ========================================
            STEP 3
            Find Payment
            ========================================
            */

        const payment = await Payment.findOne({
            razorpayOrderId: razorpay_order_id,

            userId,
        }).session(session);

        if (!payment) {
            throw new Error("PAYMENT_NOT_FOUND");
        }

        /*
            ========================================
            IDEMPOTENCY CHECK
            ========================================
            */

        if (payment.status === "SUCCESS") {

            const existingOrder = await Order.findOne({ payment: payment._id, }).session(session);

            await session.commitTransaction();

            return res.status(200).json({
                success: true,
                message: "Payment already processed",
                paymentId: payment._id,
                orderId: existingOrder?._id || null,
            });
        }

        if (!payment.reservationId) {
            throw new Error("PAYMENT_RESERVATION_MISSING");
        }

        /*
            ========================================
            STEP 4
            Find Reservation
            ========================================
            */

        const reservation = await Reservation.findOne({
            _id: payment.reservationId,
            user: userId,
            status: "ACTIVE",
        }).session(session);

        if (!reservation) {
            throw new Error("ACTIVE_RESERVATION_NOT_FOUND");
        }

        /*
            ========================================
            STEP 5
            Check Reservation Expiry
            ========================================
            */

        if (reservation.razorpayOrderId !== razorpay_order_id) {
            throw new Error("RAZORPAY_ORDER_MISMATCH");
        }
        if (reservation.expiresAt < new Date()) {
            throw new Error("RESERVATION_EXPIRED");
        }

        if (!reservation.orderItems || !Array.isArray(reservation.orderItems) || reservation.orderItems.length === 0) {
            throw new Error("RESERVATION_ORDER_ITEMS_MISSING");
        }

        if (!reservation.shippingAddress) {
            throw new Error("RESERVATION_ADDRESS_MISSING");
        }

        if (reservation.subtotal === undefined || reservation.gst === undefined || reservation.deliveryFee === undefined || reservation.discount === undefined || reservation.totalAmount === undefined) {
            throw new Error("RESERVATION_PRICE_DATA_MISSING");
        }

        if (Number(payment.amount) !== Number(reservation.totalAmount)) {
            throw new Error("PAYMENT_AMOUNT_MISMATCH");
        }

        if (!reservation.items || !Array.isArray(reservation.items) || reservation.items.length === 0) {
            throw new Error("RESERVATION_INVENTORY_MISSING");
        }

        /*
            ========================================
            STEP 6
            Consume Inventory
            ========================================
            */

        for (const item of reservation.items) {
            const inventory = await Inventory.findOneAndUpdate(
                {
                    _id: item.inventory,

                    reserved: {
                        $gte: item.quantity,
                    },

                    stock: {
                        $gte: item.quantity,
                    },
                },
                {
                    $inc: {
                        stock: -item.quantity,

                        reserved: -item.quantity,
                    },
                },
                {
                    returnDocument: 'after',
                    session,
                },
            );

            if (!inventory) {
                throw new Error("INVENTORY_CONSUMPTION_FAILED");
            }
        }

        /*
            ========================================
            STEP 7
            Update Payment
            ========================================
            */

        payment.razorpayPaymentId = razorpay_payment_id;

        payment.razorpaySignature = razorpay_signature;

        payment.status = "SUCCESS";

        payment.paidAt = new Date();

        await payment.save({
            session,
        });

        /*
            ========================================
            STEP 8
            Complete Reservation
            ========================================
            */

        reservation.status = "COMPLETED";

        await reservation.save({
            session,
        });

        const [order] = await Order.create(
            [
                {
                    user: reservation.user,
                    reservation: reservation._id,
                    payment: payment._id,
                    items: reservation.orderItems,
                    shippingAddress: reservation.shippingAddress,
                    subtotal: reservation.subtotal,
                    deliveryFee: reservation.deliveryFee,
                    discount: reservation.discount,
                    totalAmount: reservation.totalAmount,
                    status: "ORDER_RECEIVED",
                    gst: reservation.gst,
                }
            ],
            {
                session,
            }
        );

        /*
            ========================================
            STEP 9
            Commit
            ========================================
            */

        await session.commitTransaction();
        console.log("========== PAYMENT VERIFY SUCCESS ==========");
        return res.status(200).json({
            success: true,
            message: "Payment verified successfully",
        });
    } catch (error) {
        if (session.inTransaction()) {
            await session.abortTransaction();
        }
        console.error("Payment verification error:", error);

        return res.status(400).json({
            success: false,
            message: error.message || "Payment verification failed",
        });
    } finally {
        await session.endSession();
    }
}

export const user_orders = async (req, res) => {
    try {
        const userId = req.user.id;
        const orders = await Order.find({
            user: userId,
        })
            .populate({
                path: "payment",
                select: "status paymentMethod paymentId",
            })
            .sort({
                createdAt: -1,
            })
            .lean();

        const response = orders.map((order) => ({
            _id: order._id,

            orderNumber: order._id,

            createdAt: order.createdAt,

            totalAmount: order.totalAmount,

            status: order.status,

            paymentStatus: order.payment?.status ?? "PENDING",

            paymentMethod: order.payment?.paymentMethod ?? null,

            itemsCount: order.items.length,
        }));

        return res.status(200).json({
            success: true,
            orders: response,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch orders.",
        });
    }
}

export const user_orders_orderId = async (req, res) => {
    try {

        const { orderId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(orderId)) {

            return res.status(400).json({
                success: false,
                message: "Invalid order id.",
            });

        }

        const order = await Order.findOne({
            _id: orderId,
            user: req.user.id,
        })
            .populate({
                path: "shippingAddress",
                select: "name mobileNumber houseNo street landmark city state country zipCode addressType",
            })
            .populate({
                path: "payment",
                select: "status provider razorpayPaymentId amount currency",
            })
            .lean();

        if (!order) {

            return res.status(404).json({
                success: false,
                message: "Order not found.",
            });

        }

        const response = {

            _id: order._id,
            orderNumber: `PIZ${String(order._id).slice(-6).toUpperCase()}`,
            createdAt: order.createdAt,
            paymentStatus: order.payment?.status,
            paymentMethod: order.payment?.provider,
            paymentId: order.payment?.razorpayPaymentId,
            status: order.status,
            subtotal: order.subtotal,
            deliveryFee: order.deliveryFee,
            discount: order.discount,
            gst: order.gst,
            totalAmount: order.totalAmount,
            shippingAddress: {
                name: order.shippingAddress?.name,
                mobileNumber: order.shippingAddress?.mobileNumber,
                houseNo: order.shippingAddress?.houseNo,
                street: order.shippingAddress?.street,
                landmark: order.shippingAddress?.landmark,
                city: order.shippingAddress?.city,
                state: order.shippingAddress?.state,
                country: order.shippingAddress?.country,
                zipCode: order.shippingAddress?.zipCode,
                addressType: order.shippingAddress?.addressType,
            },

            items: order.items.map(item => ({
                _id: item._id,
                cartId: item.cartId,
                pizza: item.pizza,
                type: item.type,
                name: item.name,
                image: item.image,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
                totalPrice: item.totalPrice,
                customPizza: item.customPizza,
            })),
        };

        return res.status(200).json({
            success: true,
            order: response,
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Something went wrong.",
        });
    }
}

export const downloadInvoice = async (req, res) => {
    try {
        const { id } = req.params;


        const order = await Order.findById(id)
            .populate("user", "name email phone")
            .populate("items.pizza")
            .populate("shippingAddress");

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found",
            });
        }

        if (
            req.user &&
            req.user.role === "USER" &&
            order.user._id.toString() !==
            req.user.id.toString()
        ) {

            return res.status(403).json({
                success: false,
                message: "You are not allowed to access this invoice",
            });
        }

        return generateInvoicePDF(order, res);

    } catch (error) {
        console.error(
            "Invoice generation error:",
            error
        );

        if (!res.headersSent) {

            return res.status(500).json({
                success: false,
                message: "Failed to generate invoice",
            });
        }
    }
}
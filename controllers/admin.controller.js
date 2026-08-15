import mongoose from "mongoose";
import Inventory from "../models/inventory.js";
import Order from "../models/order.js";
import Pizza from "../models/pizza.js";
import User from "../models/users.js";


export const get_all_inventory = async (req, res) => {
    try {
        const inventories = await Inventory.find({}).select(
            "name category stock threshold price isAvailable",
        );
        return res.status(200).json({ message: "All Inventories", inventories });

    } catch (error) {
        console.log('Error in get all inventory', error);
        return res.status(500).json({ success: false, message: 'Something went wrong' });
    }
};

export const update_inventory = async (req, res) => {
    try {
        const updatedInventory = await Inventory.findByIdAndUpdate(
            req.body.id,
            {
                $set: {
                    name: req.body.name,
                    price: req.body.price,
                    stock: req.body.stock,
                },
            },
            { new: true },
        );
        if (!updatedInventory) {
            return res.status(400).json({ success: false, message: "Wrong Request or data" });
        }
        res
            .status(200)
            .json({ success: true, message: "Done", updatedInventory: updatedInventory });
    } catch (error) {
        console.log(error);
        res.status(400).json({ success: false, message: "Something went wrong" });
    }
}

export const update_pizza_inventory = async (req, res) => {
    try {
        const updatedPizzaInventory = await Pizza.findByIdAndUpdate(
            req.body.id,
            {
                $set: {
                    name: req.body.formData.name,
                    price: req.body.formData.price,
                    image: req.body.formData.image,
                    description: req.body.formData.description,
                    isAvailable: req.body.formData.isAvailable,
                },
            },
            { returnDocument: "after" },
        )
            .populate("base", "name")
            .populate("sauce", "name")
            .populate("cheese", "name")
            .populate("vegetables", "name");
        if (!updatedPizzaInventory) {
            return res.status(400).json({ message: "Wrong Request or data" });
        }
        res.status(200).json({
            success: true,
            message: "Updated Successfully",
            updatedPizzaInventory: updatedPizzaInventory,
        });
    } catch (error) {
        console.log(error);
        res.status(400).json({ success: false, message: "Something went wrong" });
    }
}

export const get_all_pizzas = async (req, res) => {
    try {
        const pizzas = await Pizza.find()
            .populate("base", "name")
            .populate("sauce", "name")
            .populate("cheese", "name")
            .populate("vegetables", "name");
        return res.status(200).json({ success: true, message: "All Pizzas", pizzas });
    } catch (error) {
        console.log('Error in Get All Pizzas Admin', error);
        return res.status(500).json({ success: false, message: 'Something went wrong' });
    }
}

export const add_new_pizza = async (req, res) => {
    try {
        if (
            !req.body.data.name ||
            !req.body.data.description ||
            !req.body.data.image ||
            !req.body.data.base ||
            !req.body.data.sauce ||
            !req.body.data.cheese ||
            !req.body.data.price
        ) {
            return res
                .status(400)
                .json({ success: false, message: "Please fill all required fields." });
        }

        const ids = [
            req.body.data.base,
            req.body.data.sauce,
            req.body.data.cheese,
            ...(req.body.data.vegetables || []),
        ];

        const invalidId = ids.find((id) => !mongoose.Types.ObjectId.isValid(id));

        if (invalidId) {
            return res.status(400).json({ success: false, message: "Invalid inventory id." });
        }

        const pizzaExist = await Pizza.findOne({
            name: req.body.data.name.trim(),
        });

        if (pizzaExist) {
            return res
                .status(400)
                .json({ success: false, message: "Pizza already exists." });
        }
        const inventoryItems = await Inventory.find({
            _id: {
                $in: [
                    req.body.data.base,
                    req.body.data.sauce,
                    req.body.data.cheese,
                    ...(req.body.data.vegetables || []),
                ],
            },
        });

        const pizza = await Pizza.create({
            name: req.body.data.name.trim(),
            description: req.body.data.description,
            image: req.body.data.image,
            base: req.body.data.base,
            sauce: req.body.data.sauce,
            cheese: req.body.data.cheese,
            vegetables: req.body.data.vegetables,
            price: req.body.data.price,
            isAvailable: req.body.data.available,
        });

        return res
            .status(200)
            .json({ success: true, message: "Pizza created successfully.", pizza });
    } catch (error) {
        console.log(error);
        return res
            .status(500)
            .json({ success: false, message: "Internal Server Error" });
    }
}

export const add_new_inventory = async (req, res) => {
    try {
        if (
            !req.body.data.name ||
            !req.body.data.category ||
            !req.body.data.isAvailable ||
            !req.body.data.stock ||
            !req.body.data.threshold ||
            !req.body.data.costPrice ||
            !req.body.data.price || 
            !req.body.data.description
        ) {
            return res
                .status(400)
                .json({ success: false, message: "Please fill all required fields." });
        }

        const inventoryExist = await Inventory.findOne({
            name: req.body.data.name.trim(),
        });

        if (inventoryExist) {
            return res.status(400).json({ success: false, message: "inventory already exists." });
        }

        const inventory = await Inventory.create({
            name: req.body.data.name.trim(),
            category: req.body.data.category,
            stock: req.body.data.stock,
            threshold: req.body.data.threshold,
            costPrice: req.body.data.costPrice,
            price: req.body.data.price,
            isAvailable: req.body.data.isAvailable,
            description:req.body.data.description
        });
        return res
            .status(200)
            .json({ success: true, message: "inventory created successfully.", inventory });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
}

function formatOrderStatus(status) {
    switch (status) {
        case "ORDER_RECEIVED":
            return "Pending";

        case "IN_KITCHEN":
            return "Preparing";

        case "SENT_TO_DELIVERY":
            return "Out For Delivery";

        case "DELIVERED":
            return "Delivered";

        default:
            return status;
    }
}

export const admin_orders = async (req, res) => {
    try {
        const orders = await Order.find()

            .populate({
                path: "user",
                select: "email",
            })

            .populate({
                path: "payment",
                select: "status",
            })

            .sort({
                createdAt: -1,
            })

            .lean();

        const response = orders.map((order) => ({
            id: order._id,

            customer: order.user?.email || "Unknown",

            items: order.items.length,

            amount: order.totalAmount,

            payment: order.payment?.status == "SUCCESS" ? "Paid" : "Pending",

            status: formatOrderStatus(order.status),

            date: new Intl.DateTimeFormat("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
            }).format(order.createdAt),
        }));

        return res.status(200).json({
            success: true,

            orders: response,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Unable to fetch orders",
        });
    }
}

export const admin_order_id = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Order Id.",
            });
        }

        const order = await Order.findById(id)

            .populate({
                path: "user",

                select: "name email",
            })

            .populate({
                path: "shippingAddress",

                select:
                    "name mobileNumber houseNo street landmark city state country zipCode addressType",
            })

            .populate({
                path: "payment",

                select: "status provider razorpayPaymentId amount currency paidAt",
            })

            .lean();

        if (!order) {
            return res.status(404).json({
                success: false,

                message: "Order not found.",
            });
        }


        return res.status(200).json({
            success: true,

            order: {
                _id: order._id,

                orderNumber: `PIZ${String(order._id).slice(-6).toUpperCase()}`,

                createdAt: order.createdAt,

                status: order.status,

                deliveredAt: order.deliveredAt,

                subtotal: order.subtotal,

                deliveryFee: order.deliveryFee,

                discount: order.discount,

                gst: order.gst,

                totalAmount: order.totalAmount,

                customer: {
                    _id: order.user._id,

                    name: order.user.name,

                    email: order.user.email,
                },

                payment: {
                    status: order.payment.status,

                    provider: order.payment.provider,

                    paymentId: order.payment.razorpayPaymentId,

                    amount: order.payment.amount,

                    currency: order.payment.currency,

                    paidAt: order.payment.paidAt,
                },

                shippingAddress: {
                    name: order.shippingAddress.name,

                    mobileNumber: order.shippingAddress.mobileNumber,

                    houseNo: order.shippingAddress.houseNo,

                    street: order.shippingAddress.street,

                    landmark: order.shippingAddress.landmark,

                    city: order.shippingAddress.city,

                    state: order.shippingAddress.state,

                    country: order.shippingAddress.country,

                    zipCode: order.shippingAddress.zipCode,

                    addressType: order.shippingAddress.addressType,
                },

                items: order.items,
            },
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,

            message: "Internal Server Error.",
        });
    }
}

export const admin_order_id_status = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!id || !status) {
            return res.status(404).json({
                success: false,
                message: "Data was not correct",
            });
        }

        const order = await Order.findById(id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found",
            });
        }
        if(order.status == 'DELIVERED') return res.status(401).json({success:false,messgae:'You cannot change the status of this order'})
        order.status = status;
        await order.save();

        const roomName = `order:${id}`;

        req.io.to(roomName).emit("orderStatusUpdated", {
            orderId: order._id.toString(),
            status: order.status,
        });

        return res.status(200).json({
            success: true,
            message: "Order status updated",
            orderId: order._id.toString(),
            status: order.status,
        });
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Failed to update order status",
        });
    }
}

export const admin_dashboard = async (req, res) => {
    try {
        const [
            totalOrders,
            orderReceived,
            inKitchen,
            sentToDelivery,
            deliveredOrders,
        ] = await Promise.all([
            Order.countDocuments(),
            Order.countDocuments({ status: "ORDER_RECEIVED" }),
            Order.countDocuments({ status: "IN_KITCHEN" }),
            Order.countDocuments({ status: "SENT_TO_DELIVERY" }),
            Order.countDocuments({ status: "DELIVERED" }),
        ]);

        const revenueResult = await Order.aggregate([
            {
                $match: {
                    status: "DELIVERED",
                },
            },

            {
                $group: {
                    _id: null,

                    totalRevenue: {
                        $sum: "$totalAmount",
                    },
                },
            },
        ]);

        const revenue =
            revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0;

        const users = await User.countDocuments({
            role: "USER",
        });

        const availablePizzas = await Pizza.countDocuments({
            isAvailable: true,
        });

        const lowStockItems = await Inventory.countDocuments({
            isAvailable: true,

            $expr: {
                $lte: [
                    {
                        $subtract: ["$stock", "$reserved"],
                    },

                    "$threshold",
                ],
            },
        });

        return res.status(200).json({
            success: true,

            stats: {
                totalOrders,

                pendingOrders: orderReceived + inKitchen + sentToDelivery,

                deliveredOrders,

                cancelledOrders: 0,

                revenue,

                users,

                availablePizzas,

                lowStockItems,
            },
        });
    } catch (error) {
        console.error("Admin Dashboard Stats Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch dashboard statistics",
        });
    }
}
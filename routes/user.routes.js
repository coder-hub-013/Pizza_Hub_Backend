import { Router } from "express";
import { downloadInvoice, get_user_address, get_user_all_inventory, get_user_pizza_id, get_user_pizzas, user_add_new_address, user_latest_cart_data_on_checkout, user_orders, user_orders_orderId, user_payment_create, user_payment_verify } from "../controllers/user.controller.js";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = Router();

router.get("/pizzas", get_user_pizzas);
router.get("/pizza/:id",get_user_pizza_id);
router.get("/get-all-user-inventorys",get_user_all_inventory);
router.get("/get-user-address",authMiddleware,roleMiddleware('USER'),get_user_address);
router.post("/add-new-address",authMiddleware,roleMiddleware('USER'),user_add_new_address);
router.post("/latest-cart-data-on-checkout",authMiddleware,roleMiddleware('USER'),user_latest_cart_data_on_checkout);
router.post("/payment/create",authMiddleware,roleMiddleware('USER'),user_payment_create);
router.post("/payment/verify",authMiddleware,roleMiddleware('USER'),user_payment_verify);
router.get("/orders",authMiddleware,roleMiddleware('USER'),user_orders);
router.get("/orders/:orderId",authMiddleware,roleMiddleware('USER'),user_orders_orderId);
router.get("/orders/:id/invoice",authMiddleware,roleMiddleware('USER'),downloadInvoice);


export default router;
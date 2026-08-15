import { Router } from "express";
import {  add_new_inventory, add_new_pizza, admin_dashboard, admin_order_id, admin_order_id_status, admin_orders, get_all_inventory, get_all_pizzas, update_inventory, update_pizza_inventory } from "../controllers/admin.controller.js";

const router = Router();

router.post("/add-new-inventory",add_new_inventory);
router.put("/update_inventory",update_inventory);
router.get("/get-all-inventorys",get_all_inventory);
router.put("/update-pizza-inventory",update_pizza_inventory);
router.get("/get-all-pizzas",get_all_pizzas);
router.post("/add-new-pizza",add_new_pizza);
router.get("/orders",admin_orders);
router.get("/order/:id",admin_order_id);
router.put("/order/:id/status",admin_order_id_status);
router.get("/dashboard",admin_dashboard);

export default router;
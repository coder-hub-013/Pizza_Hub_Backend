import Inventory from "../models/inventory.js";
import { sendLowStockEmail } from "./emailService.js";
export const checkLowStock = async (inventory) => {
    try {

        const availableStock =
            inventory.stock - inventory.reserved;


        console.log({
            name: inventory.name,
            stock: inventory.stock,
            reserved: inventory.reserved,
            availableStock,
            threshold: inventory.threshold,
            lowStockNotified: inventory.lowStockNotified,
        });


        // Available stock is not low
        if (
            availableStock >= inventory.threshold
        ) {
            return;
        }


        // Already notified
        if (inventory.lowStockNotified) {
            return;
        }


        // Send email
        await sendLowStockEmail({
            ...inventory.toObject(),
            availableStock,
        });


        // Mark notification as sent
        inventory.lowStockNotified = true;

        await inventory.save();


        console.log(
            `Low stock email sent for ${inventory.name}`
        );

    } catch (error) {

        console.error(
            `Low stock check failed for ${inventory.name}:`,
            error
        );

    }
};
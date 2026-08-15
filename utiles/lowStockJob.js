import cron from "node-cron";

import Inventory from "../models/inventory.js";
import { checkLowStock } from "./lowStockService.js";


// Run every hour
cron.schedule("0 * * * *", async () => {

    console.log(
        "Running scheduled low stock check..."
    );

    try {

        const lowStockItems =
            await Inventory.find({

                $expr: {

                    $lt: [

                        {
                            $subtract: [
                                "$stock",
                                "$reserved"
                            ]
                        },

                        "$threshold"

                    ]

                }

            });


        console.log(
            `Found ${lowStockItems.length} low stock items`
        );


        for (const inventory of lowStockItems) {

            await checkLowStock(inventory);

        }


        console.log(
            "Scheduled low stock check completed"
        );


    } catch (error) {

        console.error(
            "Low stock cron job failed:",
            error
        );

    }

});
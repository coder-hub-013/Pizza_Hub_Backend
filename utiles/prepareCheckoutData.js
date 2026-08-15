import mongoose from "mongoose";
import Inventory from "../models/inventory.js";
import Pizza from "../models/pizza.js";

const prepareCheckoutData = async (items) => {
    if (
        !Array.isArray(items) ||
        items.length === 0
    ) {
        throw new Error("No checkout items provided");
    }

    const inventoryRequirements = new Map();
    const orderItems = [];
    let totalAmount = 0;


    const addRequirement = (inventoryId, quantity) => {
        const id = inventoryId.toString();

        const currentQuantity =
            inventoryRequirements.get(id) || 0;

        inventoryRequirements.set(
            id,
            currentQuantity + quantity
        );
    };

    for (const item of items) {

        const quantity = Number(item.quantity);

        if (
            !Number.isInteger(item.quantity) ||
            item.quantity <= 0
        ) {
            throw new Error(
                "INVALID_QUANTITY"
            );
        }

        /*
        ========================================
        CUSTOM PIZZA
        ========================================
        */

        if (item.type === "custom") {

            const {
                base, sauce, cheese,
                vegetables = [],
            } = item.customPizza || {};

            const baseId = base._id;
            const sauceId = sauce._id;
            const cheeseId = cheese._id;
            const vegetableIds = vegetables.map(
                (vegetable) => vegetable._id
            );

            if (
                !baseId ||
                !sauceId ||
                !cheeseId
            ) {
                throw new Error(
                    "INVALID_CUSTOM_PIZZA"
                );
            }

            if (vegetableIds.some((id) => !id)) { throw new Error("INVALID_CUSTOM_PIZZA"); }

            const inventoryIds = [
                baseId,
                sauceId,
                cheeseId,
                ...vegetableIds,
            ];

            const inventories =
                await Inventory.find({
                    _id: {
                        $in: inventoryIds,
                    },
                }).lean();

            const inventoryMap =
                new Map(
                    inventories.map(
                        (inventory) => [
                            inventory._id.toString(),
                            inventory,
                        ]
                    )
                );

            const baseInventory = inventoryMap.get(baseId.toString());

            const sauceInventory = inventoryMap.get(sauceId.toString());

            const cheeseInventory = inventoryMap.get(cheeseId.toString());

            if (!baseInventory) { throw new Error("BASE_NOT_AVAILABLE"); }

            if (!sauceInventory) { throw new Error("SAUCE_NOT_AVAILABLE"); }

            if (!cheeseInventory) { throw new Error("CHEESE_NOT_AVAILABLE"); }

            const vegetableInventories = vegetableIds.map((id) => inventoryMap.get(id.toString()));

            if (vegetableInventories.some((vegetable) => !vegetable)) {
                throw new Error("VEGETABLE_NOT_AVAILABLE");
            }

            const allIngredients = [baseInventory, sauceInventory, cheeseInventory, ...vegetableInventories,];
            const unavailableIngredient = allIngredients.find((ingredient) => {
                if (!ingredient.isAvailable) {
                    return true;
                }
                const availableQuantity = ingredient.stock - ingredient.reserved;
                return (availableQuantity < quantity);
            });
            if (unavailableIngredient) {
                throw new Error(`${unavailableIngredient.name} is currently unavailable or does not have enough stock`);
            }

 
            const pizzaPrice =
                49 +
                baseInventory.price +
                sauceInventory.price +
                cheeseInventory.price +
                vegetableInventories.reduce((total, vegetable) => total + vegetable.price, 0);

            const itemSubtotal = pizzaPrice * quantity;
            totalAmount += itemSubtotal;

            addRequirement(baseInventory._id, quantity);
            addRequirement(sauceInventory._id, quantity);
            addRequirement(cheeseInventory._id, quantity);

            for (
                const vegetable
                of vegetableInventories
            ) {
                addRequirement(
                    vegetable._id,
                    quantity
                );
            }

            orderItems.push({
                pizza: null,
                cartId: item.cartId,
                type: "CUSTOM",
                name: "Custom Pizza",
                image: item.image || null,
                quantity: quantity,
                unitPrice: pizzaPrice,
                totalPrice: itemSubtotal,
                customPizza: {
                    base: { inventory: baseInventory._id, name: baseInventory.name, },
                    sauce: { inventory: sauceInventory._id, name: sauceInventory.name, },
                    cheese: { inventory: cheeseInventory._id, name: cheeseInventory.name, },
                    vegetables: vegetableInventories.map((vegetable) => ({ inventory: vegetable._id, name: vegetable.name, })),
                },
            });
        }

        /*
        ========================================
        PREDEFINED PIZZA
        ========================================
        */

        else if (
            item.type === "predefined"
        ) {

            if (!item.pizzaId) {
                throw new Error(
                    "PIZZA_ID_REQUIRED"
                );
            }

            const pizza =
                await Pizza.findById(
                    item.pizzaId
                )
                    .populate("base")
                    .populate("sauce")
                    .populate("cheese")
                    .populate("vegetables")
                    .lean();

            if (!pizza) {
                throw new Error(
                    "PIZZA_NOT_FOUND"
                );
            }

            if (
                !pizza.isAvailable
            ) {
                throw new Error(
                    "PIZZA_NOT_AVAILABLE"
                );
            }

            if (
                !pizza.base ||
                !pizza.sauce ||
                !pizza.cheese
            ) {
                throw new Error(
                    "PIZZA_INGREDIENT_MISSING"
                );
            }

            const ingredients = [pizza.base, pizza.sauce, pizza.cheese, ...pizza.vegetables,];

            const unavailableIngredient = ingredients.find((ingredient) => {
                if (!ingredient) { return true; }
                if (!ingredient.isAvailable) { return true; }
                const availableQuantity = ingredient.stock - ingredient.reserved;
                return (availableQuantity < quantity);
            });

            if (unavailableIngredient) { throw new Error(`${unavailableIngredient.name} is currently unavailable or does not have enough stock`); }

            const itemSubtotal = pizza.price * quantity;
            totalAmount += itemSubtotal;

            addRequirement(
                pizza.base._id,
                item.quantity
            );

            addRequirement(
                pizza.sauce._id,
                item.quantity
            );

            addRequirement(
                pizza.cheese._id,
                item.quantity
            );

            for (
                const vegetable
                of pizza.vegetables
            ) {
                addRequirement(
                    vegetable._id,
                    item.quantity
                );
            }


            orderItems.push({
                pizza: pizza._id,
                cartId: item.cartId,
                type: "PREDEFINED",
                name: pizza.name,
                image: pizza.image || null,
                quantity: quantity,
                unitPrice: pizza.price,
                totalPrice: itemSubtotal,
            });
        }

        else {
            throw new Error(
                "INVALID_ITEM_TYPE"
            );
        }
    }

    const requirements =
        Array.from(
            inventoryRequirements.entries()
        ).map(
            ([
                inventory,
                quantity,
            ]) => ({
                inventory,
                quantity,
            })
        );

    /*
========================================
FINAL STOCK VALIDATION
========================================
*/

    const inventoryIds = requirements.map(
        (item) => item.inventory
    );

    const inventories = await Inventory.find({
        _id: {
            $in: inventoryIds,
        },
    }).lean();

    const inventoryMap = new Map(
        inventories.map((inventory) => [
            inventory._id.toString(),
            inventory,
        ])
    );

    for (const requirement of requirements) {

        const inventory = inventoryMap.get(
            requirement.inventory.toString()
        );

        if (!inventory) {
            throw new Error("INVENTORY_NOT_FOUND");
        }

        if (!inventory.isAvailable) {
            throw new Error(`${inventory.name} is currently unavailable.`);
        }
        const availableQuantity =
            inventory.stock - inventory.reserved;

        if (
            availableQuantity < requirement.quantity
        ) {
            throw new Error(
                `${inventory.name} has insufficient stock.`
            );
        }
    }

    return {
        inventoryRequirements: requirements,
        totalAmount: totalAmount,
        orderItems: orderItems,
    };
};

export {
    prepareCheckoutData,
};
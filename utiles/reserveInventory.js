import Inventory from "../models/inventory.js";

const reserveInventory = async (
    inventoryRequirements,
    session
) => {

    const reservedItems = [];

    for (
        const requirement
        of inventoryRequirements
    ) {


        const inventory =
            await Inventory.findOneAndUpdate(
                {
                    _id:
                        requirement.inventory,

                    isAvailable:
                        true,

                    $expr: {
                        $gte: [
                            "$stock",
                            {
                                $add: [
                                    "$reserved",
                                    requirement.quantity,
                                ],
                            },
                        ],
                    },
                },
                {
                    $inc: {
                        reserved:
                            requirement.quantity,
                    },
                },
                {
                    returnDocument: 'after',
                    session,
                }
            );


        if (!inventory) {
            throw new Error(
                "INSUFFICIENT_INVENTORY"
            );
        }

        reservedItems.push({
            inventory:
                inventory._id,

            quantity:
                requirement.quantity,
        });
    }

    console.log('return reserveditems sccessfully')

    return reservedItems;
};

export {
    reserveInventory,
};
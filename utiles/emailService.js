import { BrevoClient } from "@getbrevo/brevo";


const brevo = new BrevoClient({
    apiKey: process.env.BREVO_API_KEY,
});


export const sendLowStockEmail = async (inventory) => {

    try {

        const result =
            await brevo.transactionalEmails
                .sendTransacEmail({

                    sender: {
                        email:
                            process.env.BREVO_SENDER_EMAIL,

                        name:
                            process.env.BREVO_SENDER_NAME ||
                            "Pizza Delivery",
                    },


                    to: [
                        {
                            email:
                                process.env.ADMIN_EMAIL,
                        },
                    ],


                    subject:
                        `Low Stock Alert - ${inventory.name}`,


                    html: `
                        <div
                            style="
                                font-family: Arial, sans-serif;
                                max-width: 600px;
                                margin: auto;
                                padding: 25px;
                                border: 1px solid #ddd;
                                border-radius: 10px;
                            "
                        >

                            <h2
                                style="
                                    color: #dc2626;
                                "
                            >
                                ⚠️ Low Stock Alert
                            </h2>


                            <p>
                                An inventory item has fallen
                                below its configured threshold.
                            </p>


                            <table
                                border="1"
                                cellpadding="10"
                                cellspacing="0"
                                style="
                                    width: 100%;
                                    border-collapse: collapse;
                                "
                            >

                                <tr>

                                    <td>
                                        <strong>
                                            Item
                                        </strong>
                                    </td>

                                    <td>
                                        ${inventory.name}
                                    </td>

                                </tr>


                                <tr>

                                    <td>
                                        <strong>
                                            Category
                                        </strong>
                                    </td>

                                    <td>
                                        ${inventory.category}
                                    </td>

                                </tr>


                                <tr>

                                    <td>
                                        <strong>
                                            Current Stock
                                        </strong>
                                    </td>

                                    <td>
                                        ${inventory.stock}
                                    </td>

                                </tr>


                                <tr>

                                    <td>
                                        <strong>
                                            Reserved
                                        </strong>
                                    </td>

                                    <td>
                                        ${inventory.reserved}
                                    </td>

                                </tr>


                                <tr>

                                    <td>
                                        <strong>
                                            Available Stock
                                        </strong>
                                    </td>

                                    <td>
                                        ${
                                            inventory.stock -
                                            inventory.reserved
                                        }
                                    </td>

                                </tr>


                                <tr>

                                    <td>
                                        <strong>
                                            Threshold
                                        </strong>
                                    </td>

                                    <td>
                                        ${inventory.threshold}
                                    </td>

                                </tr>

                            </table>


                            <p>
                                Please update the inventory
                                as soon as possible.
                            </p>

                        </div>
                    `,

                });


        console.log(
            "Low stock email sent:",
            result?.messageId
        );


        return result;


    } catch (error) {

        console.error(
            "Brevo low stock email error:",
            error
        );

        throw error;
    }
};
import PDFDocument from "pdfkit";

export const generateInvoicePDF = (order, res) => {

    const doc = new PDFDocument({
        size: "A4",
        margin: 45,
    });


    // =========================================
    // PDF RESPONSE
    // =========================================

    res.setHeader(
        "Content-Type",
        "application/pdf"
    );

    res.setHeader(
        "Content-Disposition",
        `attachment; filename="invoice-${order._id}.pdf"`
    );


    doc.pipe(res);


    // =========================================
    // HEADER
    // =========================================

    doc
        .font("Helvetica-Bold")
        .fontSize(24)
        .text(
            "RESTAURANT NAME",
            {
                align: "center",
            }
        );


    doc
        .font("Helvetica")
        .fontSize(10)
        .fillColor("#555555")
        .text(
            "Pizza Delivery & Restaurant Management System",
            {
                align: "center",
            }
        );


    doc
        .text(
            "Sikar, Rajasthan, India",
            {
                align: "center",
            }
        );


    doc.fillColor("#000000");


    doc.moveDown(1);


    // =========================================
    // INVOICE TITLE
    // =========================================

    doc
        .font("Helvetica-Bold")
        .fontSize(22)
        .text(
            "INVOICE",
            {
                align: "center",
            }
        );


    doc.moveDown(1);


    // =========================================
    // ORDER INFORMATION BOX
    // =========================================

    const infoY = doc.y;


    doc
        .roundedRect(
            45,
            infoY,
            505,
            75,
            8
        )
        .stroke("#dddddd");


    doc
        .font("Helvetica-Bold")
        .fontSize(10)
        .text(
            "ORDER INFORMATION",
            60,
            infoY + 12
        );


    doc
        .font("Helvetica")
        .fontSize(9);


    doc.text(
        `Order ID: ${order._id}`,
        60,
        infoY + 32
    );


    doc.text(
        `Order Date: ${formatDate(
            order.createdAt
        )}`,
        60,
        infoY + 50
    );


    doc.text(
        `Status: ${formatStatus(
            order.status
        )}`,
        320,
        infoY + 32
    );


    doc.text(
        `Payment: ${getPaymentStatus(
            order.payment
        )}`,
        320,
        infoY + 50
    );


    doc.y = infoY + 95;


    // =========================================
    // CUSTOMER + ADDRESS
    // =========================================



    // =========================================
    // CUSTOMER + DELIVERY ADDRESS
    // =========================================

    const customerY = doc.y;


    // ================= CUSTOMER BOX =================

    doc
        .roundedRect(
            45,
            customerY,
            245,
            160,
            8
        )
        .stroke("#dddddd");


    doc
        .font("Helvetica-Bold")
        .fontSize(11)
        .fillColor("#000000")
        .text(
            "CUSTOMER DETAILS",
            60,
            customerY + 15
        );


    doc
        .font("Helvetica")
        .fontSize(9);


    // Customer name
    doc.text(
        `Name: ${order.user?.name ||
        order.shippingAddress?.name ||
        "N/A"
        }`,
        60,
        customerY + 40
    );


    // Customer email
    doc.text(
        `Email: ${order.user?.email ||
        "N/A"
        }`,
        60,
        customerY + 60
    );


    // Customer phone
    doc.text(
        `Phone: ${order.user?.phone ||
        order.shippingAddress?.mobileNumber ||
        "N/A"
        }`,
        60,
        customerY + 80
    );


    // ================= ADDRESS BOX =================

    doc
        .roundedRect(
            305,
            customerY,
            245,
            160,
            8
        )
        .stroke("#dddddd");


    doc
        .font("Helvetica-Bold")
        .fontSize(11)
        .text(
            "DELIVERY ADDRESS",
            320,
            customerY + 15
        );


    doc
        .font("Helvetica")
        .fontSize(9);


    const address =
        order.shippingAddress;


    if (address) {

        let addressY =
            customerY + 40;


        doc.text(
            `Name: ${address.name || "N/A"
            }`,
            320,
            addressY
        );

        addressY += 18;


        doc.text(
            `Mobile: ${address.mobileNumber || "N/A"
            }`,
            320,
            addressY
        );

        addressY += 18;


        doc.text(
            `House No: ${address.houseNo || "N/A"
            }`,
            320,
            addressY
        );

        addressY += 18;


        doc.text(
            `Street: ${address.street || "N/A"
            }`,
            320,
            addressY
        );

        addressY += 18;


        doc.text(
            `Landmark: ${address.landmark || "N/A"
            }`,
            320,
            addressY
        );

        addressY += 18;


        doc.text(
            `${address.city || ""}, ${address.state || ""
            }`,
            320,
            addressY
        );

        addressY += 18;


        doc.text(
            `${address.country || ""} - ${address.zipCode || ""
            }`,
            320,
            addressY
        );

    }

        doc.y = customerY + 180;

        doc.moveDown(1);


    // =========================================
    // ORDER ITEMS
    // =========================================

    doc
        .font("Helvetica-Bold")
        .fontSize(14)
        .text("ORDER ITEMS");


    doc.moveDown(0.7);


    const tableX = 45;
    const tableWidth = 505;

    const colItem = 230;
    const colQty = 55;
    const colPrice = 100;
    const colTotal = 120;


    const tableY = doc.y;


    // Header background

    doc
        .rect(
            tableX,
            tableY,
            tableWidth,
            28
        )
        .fill("#eeeeee");


    doc
        .fillColor("#000000")
        .font("Helvetica-Bold")
        .fontSize(9);


    doc.text(
        "ITEM",
        tableX + 10,
        tableY + 9,
        {
            width: colItem,
        }
    );


    doc.text(
        "QTY",
        tableX + colItem,
        tableY + 9,
        {
            width: colQty,
            align: "center",
        }
    );


    doc.text(
        "UNIT PRICE",
        tableX + colItem + colQty,
        tableY + 9,
        {
            width: colPrice,
            align: "right",
        }
    );


    doc.text(
        "TOTAL",
        tableX + colItem + colQty + colPrice,
        tableY + 9,
        {
            width: colTotal - 10,
            align: "right",
        }
    );


    let rowY = tableY + 28;


    // =========================================
    // ITEMS
    // =========================================

    for (
        const item of order.items || []
    ) {

        const rowHeight =
            item.type === "CUSTOM"
                ? 65
                : 40;


        // Border

        doc
            .rect(
                tableX,
                rowY,
                tableWidth,
                rowHeight
            )
            .stroke("#dddddd");


        doc
            .font("Helvetica")
            .fontSize(9)
            .fillColor("#000000");


        // Name

        doc.text(
            item.name,
            tableX + 10,
            rowY + 10,
            {
                width: colItem - 15,
            }
        );


        // Quantity

        doc.text(
            String(item.quantity),
            tableX + colItem,
            rowY + 10,
            {
                width: colQty,
                align: "center",
            }
        );


        // Unit Price

        doc.text(
            formatCurrency(
                item.unitPrice
            ),
            tableX + colItem + colQty,
            rowY + 10,
            {
                width: colPrice,
                align: "right",
            }
        );


        // Total

        doc.text(
            formatCurrency(
                item.totalPrice
            ),
            tableX +
            colItem +
            colQty +
            colPrice,
            rowY + 10,
            {
                width: colTotal - 10,
                align: "right",
            }
        );


        // =====================================
        // CUSTOM PIZZA DETAILS
        // =====================================

        if (
            item.type === "CUSTOM" &&
            item.customPizza
        ) {

            const customization =
                getCustomizationText(
                    item.customPizza
                );


            doc
                .fontSize(8)
                .fillColor("#666666")
                .text(
                    customization,
                    tableX + 10,
                    rowY + 30,
                    {
                        width: 470,
                    }
                );


            doc.fillColor("#000000");

        }


        rowY += rowHeight;
    }


    // =========================================
    // SUMMARY
    // =========================================

    rowY += 20;


    const summaryX = 330;


    doc
        .font("Helvetica")
        .fontSize(10);


    doc.text(
        "Subtotal",
        summaryX,
        rowY,
        {
            width: 100,
        }
    );


    doc.text(
        formatCurrency(
            order.subtotal
        ),
        450,
        rowY,
        {
            width: 100,
            align: "right",
        }
    );


    rowY += 22;


    doc.text(
        "GST",
        summaryX,
        rowY,
        {
            width: 100,
        }
    );


    doc.text(
        formatCurrency(
            order.gst
        ),
        450,
        rowY,
        {
            width: 100,
            align: "right",
        }
    );


    rowY += 22;


    doc.text(
        "Delivery Fee",
        summaryX,
        rowY,
        {
            width: 100,
        }
    );


    doc.text(
        formatCurrency(
            order.deliveryFee
        ),
        450,
        rowY,
        {
            width: 100,
            align: "right",
        }
    );


    rowY += 22;


    doc.text(
        "Discount",
        summaryX,
        rowY,
        {
            width: 100,
        }
    );


    doc.text(
        `- ${formatCurrency(
            order.discount
        )}`,
        450,
        rowY,
        {
            width: 100,
            align: "right",
        }
    );


    rowY += 10;


    doc
        .moveTo(
            summaryX,
            rowY
        )
        .lineTo(
            550,
            rowY
        )
        .stroke("#cccccc");


    rowY += 15;


    doc
        .font("Helvetica-Bold")
        .fontSize(13);


    doc.text(
        "TOTAL",
        summaryX,
        rowY
    );


    doc.text(
        formatCurrency(
            order.totalAmount
        ),
        440,
        rowY,
        {
            width: 110,
            align: "right",
        }
    );


    // =========================================
    // PAYMENT INFORMATION
    // =========================================

    rowY += 55;


    doc
        .font("Helvetica-Bold")
        .fontSize(11)
        .text(
            "PAYMENT INFORMATION",
            45,
            rowY
        );


    rowY += 20;


    doc
        .font("Helvetica")
        .fontSize(9);


    doc.text(
        `Payment Status: ${getPaymentStatus(
            order.payment
        )
        }`,
        45,
        rowY
    );


    if (
        order.payment?.paymentId
    ) {

        doc.text(
            `Transaction ID: ${order.payment.paymentId
            }`,
            45,
            rowY + 18
        );

    }


    // =========================================
    // FOOTER
    // =========================================

    doc
        .fontSize(9)
        .fillColor("#666666")
        .text(
            "Thank you for ordering with us!",
            45,
            760,
            {
                width: 505,
                align: "center",
            }
        );


    doc
        .fontSize(8)
        .text(
            "This is a computer-generated invoice and does not require a signature.",
            45,
            778,
            {
                width: 505,
                align: "center",
            }
        );


    // Finish

    doc.end();
};


// =========================================
// ADDRESS
// =========================================

const writeAddress = (
    doc,
    address,
    x,
    y
) => {

    if (!address) {

        doc.text(
            "Address not available",
            x,
            y
        );

        return;
    }


    const lines = [];


    if (address.name) {
        lines.push(
            address.name
        );
    }


    if (address.addressLine) {
        lines.push(
            address.addressLine
        );
    }


    if (address.area) {
        lines.push(
            address.area
        );
    }


    if (address.city) {
        lines.push(
            address.city
        );
    }


    if (address.state) {
        lines.push(
            address.state
        );
    }


    if (address.pincode) {
        lines.push(
            address.pincode
        );
    }


    doc.text(
        lines.join(", "),
        x,
        y,
        {
            width: 215,
            lineGap: 3,
        }
    );
};


// =========================================
// CUSTOM PIZZA
// =========================================

const getCustomizationText = (
    customPizza
) => {

    const parts = [];


    if (
        customPizza.base?.name
    ) {

        parts.push(
            `Base: ${customPizza.base.name}`
        );

    }


    if (
        customPizza.sauce?.name
    ) {

        parts.push(
            `Sauce: ${customPizza.sauce.name}`
        );

    }


    if (
        customPizza.cheese?.name
    ) {

        parts.push(
            `Cheese: ${customPizza.cheese.name}`
        );

    }


    if (
        customPizza.vegetables?.length
    ) {

        const vegetables =
            customPizza.vegetables
                .map(
                    vegetable =>
                        vegetable.name
                )
                .join(", ");


        parts.push(
            `Vegetables: ${vegetables}`
        );

    }


    return parts.join(" | ");
};


// =========================================
// CURRENCY
// =========================================

const formatCurrency = (
    amount
) => {

    const value =
        Number(amount) || 0;


    return `Rs. ${value.toFixed(2)}`;
};


// =========================================
// DATE
// =========================================

const formatDate = (
    date
) => {

    if (!date) {
        return "N/A";
    }


    return new Date(
        date
    ).toLocaleString(
        "en-IN",
        {
            dateStyle: "medium",
            timeStyle: "short",
        }
    );
};


// =========================================
// ORDER STATUS
// =========================================

const formatStatus = (
    status
) => {

    if (!status) {
        return "N/A";
    }


    return status
        .replaceAll("_", " ")
        .toLowerCase()
        .replace(
            /\b\w/g,
            char =>
                char.toUpperCase()
        );
};


// =========================================
// PAYMENT STATUS
// =========================================

const getPaymentStatus = (
    payment
) => {

    if (!payment) {
        return "PAID";
    }


    if (payment.status) {

        return payment.status
            .replaceAll("_", " ")
            .toUpperCase();

    }


    return "PAID";
};
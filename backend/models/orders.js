const mongoose = require("mongoose");

const orders = new mongoose.Schema({
    user: {
        type: mongoose.Types.ObjectId,
        ref: "user",
    },
    book: {
        type: mongoose.Types.ObjectId,
        ref: "books",
    },
    status: {
        type: String,
        default: "Order Placed",
        enum: ["Order Placed", "Out for delivery", "Delivered", "Canceled"]
    },
    paymentMethod: {
        type: String,
        default: "COD",
        enum: ["COD", "Razorpay"],
    },
    payment: {
        type: mongoose.Types.ObjectId,
        ref: "payment",
    },
    razorpayPaymentId: {
        type: String,
    },
},
    { timestamps: true }
);

// The same captured payment can reach both the browser callback and webhook.
// Index only online-payment orders so legacy COD orders remain unrestricted.
orders.index(
    { payment: 1, book: 1 },
    { unique: true, partialFilterExpression: { payment: { $exists: true } } }
);

module.exports = mongoose.model("order",orders);

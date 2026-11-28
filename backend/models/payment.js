const mongoose = require("mongoose");

// This is the server-side link between a Razorpay order and the books being
// purchased. It deliberately stores the amount calculated by the API, rather
// than accepting an amount from the browser during payment verification.
const payment = new mongoose.Schema(
    {
        user: {
            type: mongoose.Types.ObjectId,
            ref: "user",
            required: true,
        },
        books: [
            {
                type: mongoose.Types.ObjectId,
                ref: "books",
                required: true,
            },
        ],
        razorpayOrderId: {
            type: String,
            required: true,
            unique: true,
        },
        razorpayPaymentId: {
            type: String,
            unique: true,
            sparse: true,
        },
        amount: {
            type: Number,
            required: true,
        },
        currency: {
            type: String,
            default: "INR",
        },
        status: {
            type: String,
            enum: ["created", "processing", "paid"],
            default: "created",
        },
        processingStartedAt: {
            type: Date,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("payment", payment);

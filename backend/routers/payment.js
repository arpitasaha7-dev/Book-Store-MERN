const crypto = require("crypto");
const express = require("express");
const Razorpay = require("razorpay");
const { authenticateToken } = require("./userAuth");
const Book = require("../models/book");
const Order = require("../models/orders");
const Payment = require("../models/payment");
const User = require("../models/user");

const router = express.Router();

const getAuthenticatedUser = async (req) => {
    const claims = req.user?.authClaims || [];
    const username = claims.find((claim) => claim.name)?.name;

    return username ? User.findOne({ username }) : null;
};

const getRazorpayClient = () => {
    const { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET } = process.env;
    if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
        return null;
    }

    return new Razorpay({
        key_id: RAZORPAY_KEY_ID,
        key_secret: RAZORPAY_KEY_SECRET,
    });
};

const safeSignatureMatch = (expected, received) => {
    if (!received || expected.length !== received.length) {
        return false;
    }

    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(received));
};

const hasValidPaymentSignature = (razorpayOrderId, razorpayPaymentId, signature) => {
    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret || !razorpayOrderId || !razorpayPaymentId || !signature) {
        return false;
    }

    const expectedSignature = crypto
        .createHmac("sha256", secret)
        .update(`${razorpayOrderId}|${razorpayPaymentId}`)
        .digest("hex");

    return safeSignatureMatch(expectedSignature, signature);
};

const fulfilCapturedPayment = async (payment, razorpayPaymentId) => {
    if (payment.status === "paid") {
        return { alreadyFulfilled: true };
    }

    const staleProcessingThreshold = new Date(Date.now() - (5 * 60 * 1000));
    const claimedPayment = await Payment.findOneAndUpdate(
        {
            _id: payment._id,
            $or: [
                { status: "created" },
                { status: "processing", processingStartedAt: { $lte: staleProcessingThreshold } },
            ],
        },
        {
            $set: {
                status: "processing",
                razorpayPaymentId,
                processingStartedAt: new Date(),
            },
        },
        { new: true }
    );

    if (!claimedPayment) {
        const latestPayment = await Payment.findById(payment._id).select("status");
        return { alreadyFulfilled: latestPayment?.status === "paid", pending: latestPayment?.status === "processing" };
    }

    try {
        const books = await Book.find({ _id: { $in: claimedPayment.books } }).select("_id");
        if (books.length !== claimedPayment.books.length) {
            throw new Error("One or more books in this payment are no longer available");
        }

        let orders = await Order.find({ payment: claimedPayment._id }).select("_id");
        if (orders.length === 0) {
            orders = await Order.insertMany(
                claimedPayment.books.map((bookId) => ({
                    user: claimedPayment.user,
                    book: bookId,
                    paymentMethod: "Razorpay",
                    payment: claimedPayment._id,
                    razorpayPaymentId,
                }))
            );
        }
        const orderIds = orders.map((order) => order._id);

        await User.findByIdAndUpdate(claimedPayment.user, {
            $addToSet: { orders: { $each: orderIds } },
            $pull: { cart: { $in: claimedPayment.books } },
        });
        await Payment.findByIdAndUpdate(claimedPayment._id, {
            $set: { status: "paid" },
            $unset: { processingStartedAt: "" },
        });

        return { fulfilled: true };
    } catch (error) {
        // Let a verified callback or webhook retry fulfilment after a transient
        // database error; do not discard a payment that Razorpay has captured.
        await Payment.findByIdAndUpdate(claimedPayment._id, {
            $set: { status: "created" },
            $unset: { processingStartedAt: "" },
        });
        throw error;
    }
};

// Creates a Razorpay order from the books currently in the authenticated user's cart.
router.post("/payments/razorpay/order", authenticateToken, async (req, res) => {
    try {
        const user = await getAuthenticatedUser(req);
        const razorpay = getRazorpayClient();
        if (!razorpay || !process.env.RAZORPAY_KEY_ID) {
            return res.status(503).json({ message: "Online payments are not configured yet." });
        }
        if (!user || user.role !== "user") {
            return res.status(401).json({ message: "Unable to identify the signed-in user" });
        }

        const bookIds = [...new Set(user.cart.map((bookId) => bookId.toString()))];
        if (bookIds.length === 0) {
            return res.status(400).json({ message: "Your cart is empty" });
        }

        const books = await Book.find({ _id: { $in: bookIds } }).select("_id price");
        if (books.length !== bookIds.length) {
            return res.status(400).json({ message: "One or more books in your cart are unavailable" });
        }

        const amount = Math.round(books.reduce((sum, book) => sum + Number(book.price), 0) * 100);
        if (!Number.isSafeInteger(amount) || amount < 100) {
            return res.status(400).json({ message: "The cart total is not eligible for online payment" });
        }

        const receipt = `bs_${user._id.toString().slice(-8)}_${Date.now().toString(36)}_${crypto.randomBytes(3).toString("hex")}`;
        const razorpayOrder = await razorpay.orders.create({
            amount,
            currency: "INR",
            receipt,
        });

        await Payment.create({
            user: user._id,
            books: bookIds,
            razorpayOrderId: razorpayOrder.id,
            amount,
            currency: razorpayOrder.currency,
        });

        return res.status(201).json({
            keyId: process.env.RAZORPAY_KEY_ID,
            orderId: razorpayOrder.id,
            amount: razorpayOrder.amount,
            currency: razorpayOrder.currency,
        });
    } catch (error) {
        console.error("Unable to create Razorpay order:", error.message);
        return res.status(500).json({ message: "Unable to start the online payment. Please try again." });
    }
});

// The callback is trusted only after matching it with the server-created order
// and validating Razorpay's HMAC signature.
router.post("/payments/razorpay/verify", authenticateToken, async (req, res) => {
    try {
        const user = await getAuthenticatedUser(req);
        const { razorpay_payment_id, razorpay_order_id, razorpay_signature } = req.body || {};
        if (!user || user.role !== "user") {
            return res.status(401).json({ message: "Unable to identify the signed-in user" });
        }

        const payment = await Payment.findOne({ razorpayOrderId: razorpay_order_id, user: user._id });
        if (!payment) {
            return res.status(404).json({ message: "Payment order not found" });
        }
        if (!hasValidPaymentSignature(payment.razorpayOrderId, razorpay_payment_id, razorpay_signature)) {
            return res.status(400).json({ message: "Payment signature verification failed" });
        }
        if (payment.status === "paid") {
            return res.status(200).json({ success: true, message: "Payment was already verified." });
        }
        const razorpay = getRazorpayClient();
        if (!razorpay) {
            return res.status(503).json({ message: "Online payments are not configured yet." });
        }
        const gatewayPayment = await razorpay.payments.fetch(razorpay_payment_id);
        if (
            gatewayPayment.order_id !== payment.razorpayOrderId ||
            gatewayPayment.amount !== payment.amount ||
            gatewayPayment.currency !== payment.currency
        ) {
            return res.status(400).json({ message: "Payment details do not match this order" });
        }
        if (gatewayPayment.status !== "captured") {
            return res.status(202).json({
                success: false,
                pending: true,
                message: "Your payment is being confirmed. Your order will appear shortly.",
            });
        }

        const result = await fulfilCapturedPayment(payment, razorpay_payment_id);
        if (result.pending) {
            return res.status(202).json({ success: false, pending: true, message: "Your payment is already being confirmed." });
        }
        if (!result.fulfilled && !result.alreadyFulfilled) {
            return res.status(409).json({ message: "This payment cannot be confirmed. Please contact support if you were charged." });
        }

        return res.status(200).json({ success: true, message: "Payment successful! Your order has been placed." });
    } catch (error) {
        console.error("Unable to verify Razorpay payment:", error.message);
        return res.status(500).json({ message: "Unable to verify your payment. Please contact support if you were charged." });
    }
});

// Register this before express.json() so the exact body can be verified.
const handleWebhook = async (req, res) => {
    try {
        const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
        const signature = req.headers["x-razorpay-signature"];
        const rawBody = Buffer.isBuffer(req.body) ? req.body : Buffer.from("");
        if (!webhookSecret || !signature) {
            return res.status(401).json({ message: "Webhook is not configured" });
        }

        const expectedSignature = crypto.createHmac("sha256", webhookSecret).update(rawBody).digest("hex");
        if (!safeSignatureMatch(expectedSignature, signature)) {
            return res.status(400).json({ message: "Invalid webhook signature" });
        }

        const event = JSON.parse(rawBody.toString("utf8"));
        const gatewayPayment = event.payload?.payment?.entity;
        if (event.event === "payment.captured" && gatewayPayment?.order_id) {
            const payment = await Payment.findOne({ razorpayOrderId: gatewayPayment.order_id });
            if (payment && gatewayPayment.amount === payment.amount && gatewayPayment.currency === payment.currency) {
                await fulfilCapturedPayment(payment, gatewayPayment.id);
            }
        }
        return res.status(200).json({ status: "ok" });
    } catch (error) {
        console.error("Unable to process Razorpay webhook:", error.message);
        return res.status(500).json({ message: "Webhook processing failed" });
    }
};

module.exports = router;
module.exports.handleWebhook = handleWebhook;

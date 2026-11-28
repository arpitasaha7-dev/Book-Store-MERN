const router = require("express").Router();
const { authenticateToken } = require("./userAuth");
const Book = require("../models/book");
const Order = require("../models/orders");
const User = require("../models/user");


const getAuthenticatedUser = async (req) => {
    const claims = req.user?.authClaims || [];
    const username = claims.find((claim) => claim.name)?.name;

    return username ? User.findOne({ username }) : null;
};

// Place a Cash on Delivery order for the authenticated user's cart.
router.post("/place-order", authenticateToken, async (req, res) => {
    try {
        const user = await getAuthenticatedUser(req);
        if (!user || user.role !== "user") {
            return res.status(401).json({ message: "Unable to identify the signed-in user" });
        }

        const cartBookIds = [...new Set(user.cart.map((bookId) => bookId.toString()))];
        if (cartBookIds.length === 0) {
            return res.status(400).json({ message: "Your cart is empty" });
        }

        const books = await Book.find({ _id: { $in: cartBookIds } }).select("_id");
        if (books.length !== cartBookIds.length) {
            return res.status(400).json({ message: "One or more books in your cart are unavailable" });
        }

        const orders = await Order.insertMany(
            cartBookIds.map((bookId) => ({ user: user._id, book: bookId }))
        );
        const orderIds = orders.map((order) => order._id);

        await User.findByIdAndUpdate(user._id, {
            $addToSet: { orders: { $each: orderIds } },
            $pull: { cart: { $in: cartBookIds } },
        });

        return res.status(201).json({ message: "Cash on Delivery order placed successfully!" });
    } catch (error) {
        console.error("Unable to place order:", error.message);
        return res.status(500).json({ message: "Unable to place your order. Please try again." });
    }
});

//get order history of particular user
router.get("/get-order-history", authenticateToken, async (req, res) => {
    try {
        const { id } = req.headers;
        const userData = await User.findById(id).populate({
            path: "orders",
            populate: {
                path: "book"
            }
        });

        const orderData = userData && userData.orders ? [...userData.orders].reverse() : [];
        return res.status(200).json({ status: "success", data: orderData });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "An error occurred" });
    }
});

//get all orders --admin
router.get("/get-all-orders", authenticateToken, async (req, res) => {
    try {
        const userData = await Order.find()
            .populate("book")
            .populate("user", "username email address")
            .sort({ createdAt: -1 });
        return res.status(200).json({ status: "success", data: userData });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "An error occurred" });
    }
});

//update order --admin
router.put("/update-status/:id", authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;
        //--- 
        const order = await Order.findByIdAndUpdate(
            id,
            { status: req.body.status },
            { new: true, runValidators: true }
        );
        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }
        return res.json({ status: "success", message:"Status updated successfully!", data: order });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "An error occurred" });
    }
});


module.exports = router;

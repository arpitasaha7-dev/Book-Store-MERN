const router = require("express").Router();
const User = require("../models/user");
const { authenticateToken } = require("./userAuth");

//put book to cart
router.put("/add-to-cart", authenticateToken, async (req, res) => {
    try {
        const { bookid, id } = req.headers;
        const userData = await User.findById(id);
        const isBookInCart = userData.cart.some((cartBookId) => cartBookId.toString() === bookid);
        if (isBookInCart) {
            return res.status(200).json({ status: "Success", message: "Book already in cart" });
        }
        await User.findByIdAndUpdate(id, { $addToSet: { cart: bookid } });
        return res.status(200).json({ status: "Success", message: "Book added to cart" });
    } catch (error) {
        console.log(error);
        res.status(500).json({ status: "Error", message: "An error occurred" });
    }
});

//delete book from cart
router.put("/delete-from-cart/:bookid", authenticateToken, async (req, res) => {
    try {
        const { bookid: routeBookId } = req.params;
        const { id, bookid: headerBookId } = req.headers;
        const targetBookId = routeBookId || headerBookId;

        if (!targetBookId) {
            return res.status(400).json({ status: "Error", message: "Book id is required" });
        }

        await User.findByIdAndUpdate(id, { $pull: { cart: targetBookId } });
        return res.status(200).json({ status: "Success", message: "Book removed from cart" });
    } catch (error) {
        console.log(error);
        res.status(500).json({ status: "Error", message: "An error occurred" });
    }
});

//get cart of a particular user
router.get("/get-user-cart", authenticateToken, async (req, res) => {
    try {
        const { id } = req.headers;
        const userData = await User.findById(id).populate("cart");
        const cart = [...new Map(userData.cart.map((book) => [book._id.toString(), book])).values()].reverse();
        return res.status(200).json({ status: "Success", data: cart, });
    } catch (error) {
        console.log(error);
        res.status(500).json({ status: "Error", message: "An error occurred" });
    }
});

module.exports = router;

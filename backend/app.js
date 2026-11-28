const express = require("express");
const path = require("path");
const dotenv = require("dotenv");

dotenv.config({ path: path.join(__dirname, ".env") });

const app = express();

require("./conn/conn");
const cors = require("cors");

const user = require("./routers/user");
const Books = require("./routers/book");
const Favourite = require("./routers/favourite");
const Cart = require("./routers/cart");
const Order = require("./routers/order");
const Payment = require("./routers/payment");

const allowedOrigins = process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(",").map((origin) => origin.trim())
    : "*";

// routers
app.use(cors({ origin: allowedOrigins }));
// Razorpay signs the unmodified request body, so this route must receive it
// before the JSON parser transforms it.
app.post("/api/v1/razorpay/webhook", express.raw({ type: "application/json" }), Payment.handleWebhook);
app.use(express.json());
app.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok" });
});
app.use("/api/v1",user);
app.use("/api/v1",Books);
app.use("/api/v1",Favourite);
app.use("/api/v1",Cart);
app.use("/api/v1",Order);
app.use("/api/v1",Payment);


// create port
const PORT = process.env.PORT || 1000;
app.listen(PORT, () => {
    console.log(`Server Started at port ${PORT}`);
});

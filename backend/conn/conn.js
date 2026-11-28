const mongoose = require("mongoose");

const uri = process.env.URI;
if (!uri) {
    console.error("Missing MongoDB URI in environment. Please set URI in backend/.env.");
    process.exit(1);
}

const conn = async () => {
    try {
        await mongoose.connect(uri);
        console.log("Connected to the database");
    } catch (error) {
        console.error("Database connection error:", error);
        process.exit(1);
    }
};

conn();
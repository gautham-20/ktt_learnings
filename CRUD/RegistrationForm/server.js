require("dotenv").config();

const express = require("express");
const path = require("path");
const sequelize = require("./config/db");
const studentRoutes = require("./routes/student");

const app = express();

// Middleware and routes and app.use()- registers middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
app.use("/api/students", studentRoutes); //connect to main application

// Error handling
app.use((err, req, res, next) => {

    if (err.name === "SequelizeUniqueConstraintError") // 409 - conflict
        return res.status(409).json({ message: "Email already registered" });

    if (err.name === "SequelizeValidationError") // 400 - bad request
        return res.status(400).json({ message: "Enter valid student details" });

    console.error(err); // 500
    res.status(500).json({ message: "Internal server error" });
});

// Start server
sequelize.sync()
    .then(() => {
        console.log("Database connected");

        app.listen(process.env.PORT, () =>
            console.log("Server running on port " + process.env.PORT)
        );
    })
    .catch(err => console.error("Database connection failed", err));
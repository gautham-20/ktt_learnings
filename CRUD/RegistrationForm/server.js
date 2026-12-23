require("dotenv").config();

const express = require("express");
const path = require("path");

const sequelize = require("./config/db");
const studentRoutes = require("./routes/student");

const app = express();


// Middleware

app.use(express.json({ limit: "32kb" }));

app.use(express.static(
    path.join(__dirname, "public")
));


// Routes

app.use("/api/students", studentRoutes);


// Global error handler

app.use((err, req, res, next) => {

    if (res.headersSent) {
        return next(err);
    }

    if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
            message: "Photo must not exceed 100 KB"
        });
    }

    if (err.name === "MulterError") {
        return res.status(400).json({
            message: "Invalid file upload"
        });
    }

    if (err.name === "SequelizeUniqueConstraintError") {
        return res.status(409).json({
            message: "Email or registration number already exists"
        });
    }

    if (err.name === "SequelizeValidationError") {
        return res.status(400).json({
            message: "Invalid or missing student data"
        });
    }

    if (err.status === 400 || err.status === 413) {
        return res.status(err.status).json({
            message: err.message
        });
    }

    console.error(err.message);

    res.status(500).json({
        message: "Internal server error"
    });
});


// Database connection and server startup

async function start() {
    try {

        await sequelize.sync();

        const port = process.env.PORT || 3000;

        app.listen(port, () => {
            console.log("Database connected");
            console.log("http://localhost:3000" + port);
        });

    } catch (error) {

        console.error(
            "Database connection failed:",
            error.message
        );

        process.exitCode = 1;
    }
}

start();

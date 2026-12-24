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


// Database connection and server startup

async function start() {
    try {

        await sequelize.sync();

        const port = process.env.PORT || 3000;

        app.listen(port, () => {
            console.log("Database connected");
            console.log("Website running at http://localhost:3000");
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
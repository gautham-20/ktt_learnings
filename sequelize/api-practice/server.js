// Load environment variables
require("dotenv").config();

// Import Express
const express = require("express");

// Import middleware
const logger = require("./middleware/logger");

// Import routes
const authRoutes = require("./routes/authRoutes");
const employeeRoutes = require("./routes/employeeRoutes");

// Create Express application
const app = express();

// Convert incoming JSON into JavaScript object
app.use(express.json());

// Register logger middleware
app.use(logger);

// Basic home endpoint
app.get("/", (req, res) => {

    res.send("Employee API is running");

});

// Register authentication routes
app.use("/api/auth", authRoutes);

// Register employee routes
app.use("/api/employees", employeeRoutes);

// Handle unknown endpoints
app.use((req, res) => {

    res.status(404).json({
        message: "Endpoint not found"
    });
});

// Error-handling middleware
app.use((err, req, res, next) => {

    // Display error in terminal
    console.error(err.message);

    // Handle invalid JSON
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({
            message: "Invalid JSON"
        });
    }

    // Send generic server error
    res.status(500).json({
        message: "Internal server error"
    });
});

// Read port number from environment variable
const PORT = process.env.PORT || 3000;

// Start server
app.listen(PORT, () => {

    console.log("Server running on port " + PORT);

});
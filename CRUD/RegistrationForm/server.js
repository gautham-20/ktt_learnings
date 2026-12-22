require("dotenv").config();

const express = require("express");
const path = require("path");
const sequelize = require("./config/db");
const studentRoutes = require("./routes/student");

const app = express();

// Middleware
app.use(express.json({ limit: "32kb" }));
app.use(express.static(path.join(__dirname, "public")));

// Routes

app.use("/api/students", studentRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({
      message: "Photo must be smaller than 5 MB",
    });
  }

  if (err.name === "MulterError") {
    return res.status(400).json({  // 400 - invalid
      message: "Invalid file upload",
    });
  }

  if (err.name === "SequelizeUniqueConstraintError") {
    return res.status(409).json({ // 409 conflict
      message: "Email or registration number already exists",
    });
  }

  if (err.name === "SequelizeValidationError") {
    return res.status(400).json({
      message: "Invalid or missing student data",
    });
  }

  if (err.status === 400) {
    return res.status(400).json({
      message: err.message,
    });
  }

  console.error(err.message);

  res.status(500).json({
    message: "Internal server error",
  });
});

// Database Connection and Server Startup
sequelize
  .sync()
  .then(() => {
    const port = process.env.PORT || 3000;

    app.listen(port, "127.0.0.1", () => {
      console.log("Open http://127.0.0.1:" + port);
    });
  })
  .catch((error) => {
    console.error("Database connection failed:", error.message);
    process.exitCode = 1;
  });
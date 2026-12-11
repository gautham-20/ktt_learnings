require("dotenv").config();

const express = require("express");
const bcrypt = require("bcrypt");
const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const sequelize = require("./config/db");
const User = require("./models/User");

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // within 15 mins 
  max: 5,
  message: { message: "Too many login attempts, please try again later" }
});

app.use("/api/auth/login", loginLimiter);

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/dashboard", require("./routes/dashboardRoutes"));

async function start() {

  try {
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });
  } catch (error) {
    console.error("Database connection failed:", error);
    process.exit(1);
  }

  // Create demo users
  const password = await bcrypt.hash("Demo@123", 10);

  const roles = ["admin", "manager", "employee"];

  for (const role of roles) {

    await User.findOrCreate({
      where: { email: role + "@test.com" },
      defaults: {
        name: role,
        password: password,
        role: role
      }
    });
  }
  app.get("/", (req, res) => {
    res.redirect("/index.html");
  });

  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log("Server running on port " + port);
  });
}

start().catch(console.error);
require("dotenv").config();
const path = require("path");
const express = require("express");
const sequelize = require("./config/db");
const Employee = require("./models/Employee");
const employeeRoutes = require("./routes/employeeRoutes");
const app = express(); 


app.use(express.json());

app.use(express.static(path.join(__dirname, "public")));

app.use("/api/employees", employeeRoutes);

async function startServer() {
    try {
        await sequelize.authenticate();
        console.log("Database Connected Successfully");

        await sequelize.sync({ alter: true });

        console.log("Database tables ready");

        const port = process.env.PORT || 3000;

        app.listen(port, ()=> {
            console.log("Server running on port "+port);
        });
    } catch(error){
        console.log("Error starting server");
        console.log(error);
    }
}

startServer();
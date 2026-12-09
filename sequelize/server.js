require("dotenv").config();
const express = require("express");
const sequelize = require("./config/db");
const Employee = require("./models/Employee");
const employeeRoutes = require("./routes/employeeRoutes");
const app = express(); 

app.use(express.json());
app.use("/api/employees", employeeRoutes);

async function startServer() {
    try {
        await sequelize.authenticate();
        console.log("Database Connected Successfully");

        await sequelize.sync();

        console.log("Database tables ready");

        app.listen(process.env.PORT, ()=> {
            console.log("Server running on port "+process.env.PORT);
        });
    } catch(error){
        console.log("Error starting server");
        console.log(error);
    }
}

startServer();
const bcrypt = require("bcrypt");

const users = [
    {
        id: 1,
        email: "admin@gmail.com",
        password: bcrypt.hashSync("Admin@123", 10),
        role: "admin"
    },
    {
        id: 2,
        email: "user@gmail.com",
        password: bcrypt.hashSync("User@123", 10),
        role: "employee"
    }
];

module.exports = users;
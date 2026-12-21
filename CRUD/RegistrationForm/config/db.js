const { Sequelize } = require("sequelize");

const sequelize = new Sequelize(process.env.DATABASE_URL, {
    dialect: "postgres", //database type
    logging: false //can't perform the queries through terminal
});

module.exports = sequelize;
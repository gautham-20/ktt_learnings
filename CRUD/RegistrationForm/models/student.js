
const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Student = sequelize.define("Student", {
    name: {
        type: DataTypes.STRING(50),
        allowNull: false
    },

    email: {
        type: DataTypes.STRING(254),
        allowNull: false,
        unique: true
    },

    phone: {
        type: DataTypes.STRING(10),
        allowNull: false
    },

    emergencyPhone: {
        type: DataTypes.STRING(10),
        allowNull: false
    },

    dob: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },

    age: {
        type: DataTypes.INTEGER,
        allowNull: false
    },

    gender: {
        type: DataTypes.STRING(10),
        allowNull: false
    },

    bloodGroup: DataTypes.STRING(3),

    address: {
        type: DataTypes.TEXT,
        allowNull: false
    },

    registrationNo: {
        type: DataTypes.STRING(30),
        allowNull: false,
        unique: true
    },

    department: {
        type: DataTypes.STRING(10),
        allowNull: false
    },

    year: {
        type: DataTypes.INTEGER,
        allowNull: false
    },

    skills: {
        type: DataTypes.ARRAY(DataTypes.STRING),
        defaultValue: [],
        allowNull: false
    },

    accommodation: {
        type: DataTypes.STRING(15),
        allowNull: false
    },

    transportRequired: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        allowNull: false
    },

    portfolio: DataTypes.TEXT,

    remarks: DataTypes.TEXT,

    photo: DataTypes.BLOB

}, {
    tableName: "students",
    timestamps: false
});

module.exports = Student;

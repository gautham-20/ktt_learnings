// Import Express
const express = require("express");

// Import employee data
const employees = require("../data/employees");

// Import middleware
const authenticate = require("../middleware/authenticate");
const authorize = require("../middleware/authorize");

// Create router
const router = express.Router();

// Generate unique employee IDs
let nextId = 3;


// READ ALL EMPLOYEES
router.get("/", authenticate, (req, res) => {

    // Send all employee details
    res.status(200).json(employees);
});


// READ SINGLE EMPLOYEE
router.get("/:id", authenticate, (req, res) => {

    // Get ID from URL and convert to number
    const id = Number(req.params.id);

    // Find employee using ID
    const employee = employees.find(e => e.id === id);

    // Check whether employee exists
    if (!employee) {
        return res.status(404).json({
            message: "Employee not found"
        });
    }

    // Return employee
    res.status(200).json(employee);
});


// CREATE EMPLOYEE
router.post("/", authenticate, authorize, (req, res) => {

    // Get data from request body
    const { name, department } = req.body || {};

    // Validate required fields
    if (typeof name !== "string" || !name.trim() ||
        typeof department !== "string" || !department.trim()) {
        return res.status(400).json({
            message: "Name and department required"
        });
    }

    // Create employee object
    const employee = {
        id: nextId++,
        name: name,
        department: department
    };

    // Add employee to array
    employees.push(employee);

    // Send newly created employee
    res.status(201).json(employee);
});


// UPDATE EMPLOYEE
router.put("/:id", authenticate, authorize, (req, res) => {

    // Get employee ID
    const id = Number(req.params.id);

    // Find employee
    const employee = employees.find(e => e.id === id);

    // Check whether employee exists
    if (!employee) {
        return res.status(404).json({
            message: "Employee not found"
        });
    }

    // Get updated details
    const { name, department } = req.body || {};

    // Validate required fields
    if (typeof name !== "string" || !name.trim() ||
        typeof department !== "string" || !department.trim()) {
        return res.status(400).json({
            message: "Name and department required"
        });
    }

    // Update employee details
    employee.name = name;
    employee.department = department;

    // Send updated employee
    res.status(200).json(employee);
});


// DELETE EMPLOYEE
router.delete("/:id", authenticate, authorize, (req, res) => {

    // Get employee ID
    const id = Number(req.params.id);

    // Find employee's array index
    const index = employees.findIndex(e => e.id === id);

    // Check whether employee exists
    if (index === -1) {
        return res.status(404).json({
            message: "Employee not found"
        });
    }

    // Remove employee from array
    employees.splice(index, 1);

    // Send success response
    res.status(200).json({
        message: "Employee deleted successfully"
    });
});

// Export router
module.exports = router;
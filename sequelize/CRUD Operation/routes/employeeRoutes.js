const express = require("express");
const Employee = require("../models/Employee");

const router = express.Router();

const ALLOWED_FIELDS = ["name", "email", "department", "salary"];

function validateEmployee(data, { partial = false } = {}) {
    const errors = [];

    if (!partial || "name" in data) {
        if (typeof data.name !== "string" || data.name.trim() === "") {
            errors.push("name is required");
        }
    }

    if (!partial || "email" in data) {
        if (typeof data.email !== "string" || data.email.trim() === "") {
            errors.push("email is required");
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
            errors.push("email is not valid");
        }
    }

    if (!partial || "department" in data) {
        if (typeof data.department !== "string" || data.department.trim() === "") {
            errors.push("department is required");
        }
    }

    if (!partial || "salary" in data) {
        if (data.salary === undefined || data.salary === null || data.salary === "") {
            errors.push("salary is required");
        } else if (isNaN(Number(data.salary))) {
            errors.push("salary must be a number");
        }
    }

    return errors;
}

function handleSequelizeError(error, res) {
    if (error.name === "SequelizeUniqueConstraintError") {
        return res.status(409).json({
            message: "Email already exists"
        });
    }

    if (error.name === "SequelizeValidationError") {
        return res.status(400).json({
            message: "Validation error",
            errors: error.errors.map((e) => e.message)
        });
    }

    return res.status(500).json({
        message: "Internal server error",
        error: error.message
    });
}

// Create employee
router.post("/", async (req, res) => {
    try {
        const errors = validateEmployee(req.body);
        if (errors.length > 0) {
            return res.status(400).json({
                message: "Invalid employee data",
                errors: errors
            });
        }

        const { name, email, department, salary } = req.body;

        const employee = await Employee.create({
            name: name,
            email: email,
            department: department,
            salary: salary
        });

        res.status(201).json({
            message: "Employee created successfully",
            employee: employee
        });

    } catch (error) {
        handleSequelizeError(error, res);
    }
});

router.get("/", async (req, res) => {
    try {
        const employees = await Employee.findAll();
        res.status(200).json(employees);
    } catch(error) {
        handleSequelizeError(error, res);
    }
});

//READ one employee
router.get("/:id", async (req, res) => {
    try {
        const id = req.params.id;
        const employee = await Employee.findByPk(id);

        if (!employee) {
            return res.status(404).json({
                message: "Employee not found"
            });
        }
        res.status(200).json(employee);
    } catch (error) {
        handleSequelizeError(error, res);
    }
});

//UPDATE employee by ID
router.put("/:id", async(req, res)=>{
    try{
        const id = req.params.id;

        const updates = {};
        for (const field of ALLOWED_FIELDS) {
            if (field in req.body) {
                updates[field] = req.body[field];
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "No valid fields to update",
                allowedFields: ALLOWED_FIELDS
            });
        }

        const errors = validateEmployee(updates, { partial: true });
        if (errors.length > 0) {
            return res.status(400).json({
                message: "Invalid employee data",
                errors: errors
            });
        }

        const [updated] = await Employee.update(
            updates,
            {
                where: {
                    id:id
                }
            }
        );

        if(updated === 0){
            return res.status(404).json({
                message: "Employee not found"
            });
        }

        res.status(200).json({
            message: "Employee updated successfully"
        });

    } catch(error){
        handleSequelizeError(error, res);
    }
});

// DELETE employee by ID
router.delete("/:id", async (req, res) => {
    try {
        const id = req.params.id;

        const deleted = await Employee.destroy({
            where: {
                id: id
            }
        });

        if (deleted === 0) {
            return res.status(404).json({
                message: "Employee not found"
            });
        }

        res.status(200).json({
            message: "Employee deleted successfully"
        });

    } catch (error) {
        handleSequelizeError(error, res);
    }
});

module.exports = router;

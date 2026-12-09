const express = require("express");
const Employee = require("../models/Employee");

const router = express.Router();

// Create employee
router.post("/", async (req, res) => {
    try {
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
        res.status(500).json({
            message: "Error creating employee",
            error: error.message
        });
    }
});

router.get("/", async (req, res) => {
    try {
        const employees = await Employee.findAll();
        res.status(200).json(employees);
    } catch {
        res.status(500).json({
            message: "Error fetching employees",
            error: error.message
        });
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
        res.status(500).json({
            message: "Error fetch employee",
            error: error.message
        });
    }
});

//UPDATE employee by ID
router.put("/:id", async(req, res)=>{
    try{
        const id = req.params.id;
        
        const[updated] = await Employee.update(
            req.body,
            {
                where: {
                    id:id
                }
            }
        );

        if(updated == 0){
            return res.status(404).json({
                message: "Employee not found"
            });
        }

        res.status(200).json({
            message: "Employee updated successfully"
        });
   
    } catch(error){
        res.status(500).json({
            message: "Error updating employee",
            error: error.message
        });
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
        res.status(500).json({
            message: "Error deleting employee",
            error: error.message
        });
    }
});

module.exports = router;
const express = require("express");
const router = express.Router();
const Student = require("../models/student");

// CREATE
router.post("/", async function (req, res) {

    const { name, email, phone } = req.body;

    const student = await Student.create({
        name, email, phone
    });

    res.status(201).json(student); // 201 created
});

// READ
router.get("/", async function (req, res) {

    const students = await Student.findAll({
        order: [["id", "ASC"]]
    });

    res.json(students);
});

// UPDATE
router.put("/:id", async function (req, res) {

    const student = await Student.findByPk(req.params.id);

    if (!student) {
        return res.status(404).json({ //404 - not found
            message: "Student not found"
        });   
    }

    const { name, email, phone } = req.body;

    await student.update({
        name, email, phone
    });

    res.json(student);
});

// DELETE
router.delete("/:id", async function (req, res) {

    const student = await Student.findByPk(req.params.id);

    if (!student) {
        return res.status(404).json({
            message: "Student not found"
        });
    }

    await student.destroy();

    res.json({
        message: "Student deleted successfully"
    });
});

module.exports = router;
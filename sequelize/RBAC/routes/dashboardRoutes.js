const express = require("express");

const {
    authenticate,
    authorize
} = require("../middleware/auth");

const router = express.Router();

// Admin dashboard
router.get("/admin",
    authenticate,
    authorize("admin"),
    (req, res) => {

        res.json({
            title: "Admin Dashboard",
            features: [
                "Manage employees",
                "Manage managers",
                "All tasks"
            ]
        });
    }
);

// Manager dashboard
router.get("/manager",
    authenticate,
    authorize("manager"),
    (req, res) => {

        res.json({
            title: "Manager Dashboard",
            features: [
                "View team",
                "Assign tasks"
            ]
        });
    }
);

// Employee dashboard
router.get("/employee",
    authenticate,
    authorize("employee"),
    (req, res) => {

        res.json({
            title: "Employee Dashboard",
            features: [
                "My profile",
                "My tasks"
            ]
        });
    }
);

module.exports = router;
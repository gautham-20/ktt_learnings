const express = require("express");

const bcrypt = require("bcrypt");

const jwt = require("jsonwebtoken");

const users = require("../data/users");

const router = express.Router();

// login endpoint
router.post("/login", async(req, res)=>{

    //Get email and password from request body
    const { email, password } = req.body || {};

    //400 - Bad Request - invalid input
    if(!email || typeof password !== "string"){
        return res.status(400).json({
            message: "Email and password required"
        });
    }

    const user = users.find(u => u.email === email);

    // 401 - Unauthorized - missing or invalid authentication
    if(!user){
        return res.status(401).json({
            message: "Invalid credentials"
        });
    }
    
    const isMatch = await bcrypt.compare(password, user.password);

    // 401 - Unauthorized
    if(!isMatch){
        return res.status(401).json({
            message: "Invalid Credentials"
        });
    }

    const token = jwt.sign({
        id: user.id,
        role: user.role
    },
    process.env.JWT_SECRET,
    {
        expiresIn:"1h"
    }
);

    // 200 - request successful
    res.status(200).json({
        message: "Login successful",
        token: token
    });
});

module.exports = router;
const express = require('express');
const app = express();

app.use((req,res, next)=>{
    console.log("Request URL: ",req.url);
    next();
});

app.get("/", (req, res)=>{
    res.status(200).send("Hello Express! This is from GET()")
});

app.post("/", (req, res)=>{
    res.status(200).send("Hello Express! This is from POST()")
});

app.use((req,res, next)=>{
    res.status(404).send("404 Page Not Found")
});

app.listen(5000, ()=>{
    console.log("Server listening on Port 5000")
});


const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors({
  origin: "https://localhost:3000"
}));

app.get("/users", function(req,res){
  res.json([
    { name: "Gautham" },
    { name: "Sam" },
    { name: "Dharun" }
  ]);
});

app.listen(5000, function(){
  console.log("Backend running at https://localhost:5000");
});
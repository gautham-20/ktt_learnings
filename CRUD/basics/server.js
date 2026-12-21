// CRUD API WITHOUT DB

const { json } = require("body-parser");
const express = require("express");
const app = express(); //create express application

app.use(express.json()); //register middleware

const products = [];
let nextId = 1;

//CREATE

app.post("/products", function (req, res) {
  const product = {
    id: nextId++,
    name: req.body.name,
    price: req.body.price,
  };
  products.push(product);
  res.status(201).json(product); // 201 - created
});

// READ

app.get("/products", function (req, res) {
  res.json(products);
});

//UPDATE
app.patch("/products/:id", function (req, res) {
  const product = products.find(function (p) {
    return p.id === Number(req.params.id);
  });

  if (!product) {
    return res.status(404).json({
      // 404 - not found
      message: "Product Not Found!",
    });
  }

  product.price = req.body.price;
  res.json(product);
});

//DELETE
app.delete("/products/:id", function (req, res) {
  const index = products.findIndex(function (p) {
    return p.id === Number(req.params.id);
  });
  if (index === -1) {
    return res.status(404).json({
      message: "Product Not Found!",
    });
  }

  products.splice(index, 1);
  res.status(204).end(); //204 -  no content
});

app.listen(3000, function () {
  console.log("server running on port 3000");
});
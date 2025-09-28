const client = require("./client");
const path = require("path");
const express = require("express");
const bodyParser = require("body-parser");
const app = express();

app.set("views", path.join(__dirname, "views"));
app.set("view engine", "hbs");

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));

app.get("/", (req, res) => {
  client.getAll(null, (err, data) => {
    if (!err) {
      res.render("products", {
        results: data.products
      });
    }
  });
});

app.post("/save", (req, res) => {
  let newProduct = {
    name: req.body.name,
    quantity: req.body.quantity,
    purchased: req.body.purchased === 'true',
    created_at: req.body.created_at,
    updated_at: req.body.updated_at
  };

  client.insert(newProduct, (err, data) => {
    if (err) throw err;

    console.log("Product created", data);
    res.redirect("/");
  });
});

app.post("/update", (req, res) => {
  const updateProduct = {
    id: req.body.id,
    name: req.body.name,
    quantity: req.body.quantity,
    purchased: req.body.purchased === 'true',
    created_at: req.body.created_at,
    updated_at: req.body.updated_at
  };

  client.update(updateProduct, (err, data) => {
    if (err) throw err;
    
    console.log("Product updated successfully", data);
    res.redirect("/");
  });
});

app.post("/remove", (req, res) => {
  client.remove({ id: req.body.product_id }, (err, _) => {
    if (err) throw err;
    
    console.log("Product deleted");
    res.redirect("/");
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running at http://127.0.0.1:${PORT}`);
});
/**
 * Sofia Fedorova
 * CS 233W
 * 11/20/2025
 */
const express = require('express');
const { body, validationResult } = require('express-validator');
const app = express();
const logger = require('./middleware/logger');
const sanitizePar = require('./middleware/sanitize');
const listOfItems = require('./data');

require('./config/db');
const Item = require('./models/item');

const AppName = 'WeBuy';
const PORT = 3000;

app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use(express.json());
app.use(logger);

//app.use('/lists', require('./routes/lists'));

// ---------- BASIC ROUTES ----------

app.get('/', (req, res) => {
  const dateNow = new Date();
  res.render('index', { title: 'WeBuy Home', dateNow });
});

app.get('/about', (req, res) => {
  res.send(`
    <h1>${AppName}</h1>
    <h1>Sofia Fedorova</h1>
    <h1>Fall Term 2025</h1>
  `);
});

app.get('/user/:name', sanitizePar, (req, res) => {
  res.send(`<h2>Hello, ${req.params.name}</h2>`);
});

// ---------- ARRAY-BASED ROUTES ----------

app.get('/list', (req, res) => {
  res.render('list', {
    listItems: listOfItems,
    title: 'Shopping List'
  });
});

app.get('/item/:id', (req, res) => {
  let itemId = parseInt(req.params.id);
  let item = listOfItems.find(i => i.id === itemId);

  if (!item) {
    return res.status(404).render('error', {
      title: 'Error',
      message: 'Item not found'
    });
  }

  res.render('item', {
    item,
    title: `Item ${item.id}`
  });
});

app.get('/addItem', (req, res) => {
  res.render('addItem', { title: "Add New Item" });
});

app.post("/addItem", (req, res) => {
  let myItemName = req.body.txtItem?.trim();
  let mySection = req.body.selSection;
  let myPrice = parseFloat(req.body.numPrice);
  let myCoupon = !!req.body.chkCoupon;

  let errorArray = [];

  if (!myItemName) errorArray.push({ msg: "Item name is required." });
  if (!["drinks","produce","dairy","bakery"].includes(mySection)) errorArray.push({ msg: "Invalid section." });
  if (!(myPrice >= 0)) errorArray.push({ msg: "Price must be a number." });

  if (errorArray.length) {
    return res.status(400).render("errors", {
      errorArray,
      urlPath: "/addItem"
    });
  }

  let newItem = {
    id: listOfItems.length + 1,
    itemName: myItemName,
    section: mySection,
    price: myPrice,
    coupon: myCoupon
  };

  listOfItems.push(newItem);
  res.redirect("/list");
});

app.get('/deleteItem', (req, res) => {
  res.render('deleteItem', {
    listItems: listOfItems,
    title: 'Delete Item'
  });
});

app.post("/deleteItem", (req, res) => {
  let selectedId = req.body.itemId;
  let itemId = parseInt(selectedId);
  let index = listOfItems.findIndex(item => item.id === itemId);
  let errorArray = [];

  if (!selectedId) errorArray.push({ msg: "You must select an item to delete." });
  if (selectedId && index === -1) errorArray.push({ msg: "Selected item does not exist." });

  if (errorArray.length) {
    return res.status(400).render("errors", {
      errorArray,
      urlPath: "/deleteItem"
    });
  }

  listOfItems.splice(index, 1);
  res.redirect("/list");
});

// ---------- ERROR HANDLING ----------

app.use((theError, req, res, next) => {
  console.error("[ERROR] " + theError.message);
  const theStatus = theError.status || 500;
  res.status(theStatus).json({
    issue: "So sorry, we detected the following error: " + theError.message
  });
});

// ---------- MONGODB ROUTES ----------

app.get("/", (req, res) => {
  res.render("index", { title: "Shoppin List Index", article: "Welcome!" });
});

app.get("/list", (req, res) => {
  Item.find().sort({ section: 1 })
    .then(items => {
      res.render("list", { title: "Shopping List", listItems: items });
    })
    .catch(err => {
      res.status(500).send("Database error: unable to retrieve list items");
    });
});

app.post("/addItem", [
  body("txtItem").notEmpty().withMessage("Item name required"),
  body("selSection").isIn(["drinks","produce","dairy","bakery"]).withMessage("Invalid section"),
  body("numPrice").isFloat({ min: 0 }).withMessage("Price must be a number")
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).render("addItem", { title: "Try again!", errors: errors.array() });
  }

  Item.create({
    itemName: req.body.txtItem.trim(),
    section: req.body.selSection,
    price: parseFloat(req.body.numPrice),
    coupon: !!req.body.chkCoupon
  })
  .then(() => res.redirect("/list"))
  .catch(() => res.status(500).send("Database error: unable to add item"));
});

app.get("/deleteItem", async (req, res) => {
  try {
    const items = await Item.find();
    res.render("deleteItem", { title: "Delete Item", listItems: items });
  } catch {
    res.status(500).send("Database error: unable to retrieve list items");
  }
});

app.post("/deleteItem", async (req, res) => {
  const id = req.body.itemId;
  if (!id) {
    return res.status(400).render("errors", {
      errorArray: [{ msg: "You must select an item to delete." }],
      urlPath: "/deleteItem"
    });
  }

  try {
    await Item.findByIdAndDelete(id);
    res.redirect("/list");
  } catch {
    res.status(500).send("Database error: unable to delete item");
  }
});

app.use((req, res) => {
  res.status(404).send("<h1>Oops</h1><h2>404 Not Found</h2>");
});

app.listen(PORT, () => {
  console.log(`Web server currently listening on port ${PORT}`);
  console.log(`Web server listening on port ${PORT}`);
});

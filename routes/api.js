const express = require('express');
const { body, validationResult } = require('express-validator');
const itemList = require('../models/item');
const router = express.Router();

router.get('/list', async (req, res) => {
    const filter = req.query || {};
    const items = await itemList.find(filter);
    if (items.length === 0) return res.json({ message: "There are no items here" });
    res.json(items);
  });

  router.get('/list/:id', async (req, res) => {
    const item = await itemList.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Oops, item not found" });
    res.json(item);
  });
  
  router.post('/list',
    body('name').notEmpty().withMessage('Name is required'),
    async (req, res) => {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
      const item = await itemList.create(req.body);
      res.status(201).json(item);
    }
  );

  router.put('/list/:id',
    body('name').optional().notEmpty(),
    async (req, res) => {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
      const item = await itemList.findByIdAndUpdate(req.params.id, req.body, { new: true });
      if (!item) return res.status(404).json({ message: "Oops, item not found"  });
      res.json(item);
    }
  );
  
  router.delete('/list/:id', async (req, res) => {
    const item = await itemList.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: "Item not found" });
    res.json({ message: "Item was deleted" });
  });
  
  module.exports = router;
  
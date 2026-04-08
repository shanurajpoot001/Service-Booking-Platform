const express = require('express');
const Provider = require('../models/Provider');

const router = express.Router();

router.get('/', async (req, res) => {
  const items = await Provider.find().sort({ createdAt: -1 });
  return res.json(items.map((p) => ({
    id: p._id.toString(),
    name: p.name,
    category: p.category,
    image: p.image,
    description: p.description,
    location: p.location,
    timeSlots: p.timeSlots
  })));
});

router.get('/:id', async (req, res) => {
  const p = await Provider.findById(req.params.id);
  if (!p) return res.status(404).json({ message: 'Provider not found' });
  return res.json({
    id: p._id.toString(),
    name: p.name,
    category: p.category,
    image: p.image,
    description: p.description,
    location: p.location,
    timeSlots: p.timeSlots
  });
});

module.exports = router;


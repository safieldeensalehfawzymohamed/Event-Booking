const express = require('express');
const mongoose = require('mongoose');
const Event = require('../models/Event');

const router = express.Router();
const validId = (id) => mongoose.isValidObjectId(id);

// List upcoming events. Use ?search=music to search titles and descriptions.
router.get('/', async (req, res, next) => {
  try {
    const filter = { date: { $gte: new Date() } };
    if (req.query.search) {
      const term = String(req.query.search).trim();
      filter.$or = [
        { title: { $regex: term, $options: 'i' } },
        { description: { $regex: term, $options: 'i' } },
        { location: { $regex: term, $options: 'i' } }
      ];
    }
    const events = await Event.find(filter).sort({ date: 1 });
    res.json(events);
  } catch (error) { next(error); }
});

router.get('/:id', async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ error: 'Invalid event ID.' });
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ error: 'Event not found.' });
    res.json(event);
  } catch (error) { next(error); }
});

router.post('/', async (req, res, next) => {
  try {
    const { title, description, date, location, capacity, price = 0 } = req.body;
    if (!title || !date || !location || !Number.isInteger(capacity) || capacity < 1 || !Number.isFinite(price) || price < 0) {
      return res.status(400).json({ error: 'Provide title, date, location, a positive whole-number capacity, and a non-negative price.' });
    }
    if (Number.isNaN(Date.parse(date)) || new Date(date) <= new Date()) {
      return res.status(400).json({ error: 'Event date must be a valid future date.' });
    }
    const event = await Event.create({ title, description, date, location, capacity, availableSeats: capacity, price });
    res.status(201).json(event);
  } catch (error) { next(error); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ error: 'Invalid event ID.' });
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ error: 'Event not found.' });
    res.json({ message: 'Event deleted.' });
  } catch (error) { next(error); }
});
router.patch('/:id', async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ error: 'Invalid event ID.' });
    const allowed = ['title', 'description', 'date', 'location', 'price'];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }
    if (updates.date && (Number.isNaN(Date.parse(updates.date)) || new Date(updates.date) <= new Date())) {
      return res.status(400).json({ error: 'Event date must be a valid future date.' });
    }
    const event = await Event.findByIdAndUpdate(req.params.id, { $set: updates }, { new: true, runValidators: true });
    if (!event) return res.status(404).json({ error: 'Event not found.' });
    res.json(event);
  } catch (error) { next(error); }
});
module.exports = router;

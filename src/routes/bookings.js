const express = require('express');
const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Event = require('../models/Event');

const router = express.Router();
const validId = (id) => mongoose.isValidObjectId(id);

// Reserve seats atomically so simultaneous requests cannot exceed event capacity.
router.post('/', async (req, res, next) => {
  let reservedEvent;
  try {
    const { eventId, attendeeName, attendeeEmail, seats = 1 } = req.body;
    if (!validId(eventId) || !attendeeName || !attendeeEmail || !Number.isInteger(seats) || seats < 1) {
      return res.status(400).json({ error: 'Provide a valid eventId, attendeeName, attendeeEmail, and positive whole-number seats.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(attendeeEmail)) {
      return res.status(400).json({ error: 'Provide a valid attendeeEmail.' });
    }
    reservedEvent = await Event.findOneAndUpdate(
      { _id: eventId, date: { $gte: new Date() }, availableSeats: { $gte: seats } },
      { $inc: { availableSeats: -seats } },
      { new: true }
    );
    if (!reservedEvent) {
      const exists = await Event.exists({ _id: eventId });
      return res.status(exists ? 409 : 404).json({ error: exists ? 'Event is in the past or does not have enough available seats.' : 'Event not found.' });
    }
    const booking = await Booking.create({ event: eventId, attendeeName, attendeeEmail, seats });
    res.status(201).json(booking);
  } catch (error) {
    // Return seats if saving the booking fails after the reservation.
    if (reservedEvent) await Event.updateOne({ _id: reservedEvent._id }, { $inc: { availableSeats: Number(req.body.seats || 1) } }).catch(() => {});
    next(error);
  }
});

router.get('/', async (req, res, next) => {
  try {
    if (req.query.email) {
      const bookings = await Booking.find({ attendeeEmail: String(req.query.email).toLowerCase() }).populate('event').sort({ createdAt: -1 });
      return res.json(bookings);
    }
    res.status(400).json({ error: 'Add ?email=you@example.com to find bookings.' });
  } catch (error) { next(error); }
});

router.patch('/:id/cancel', async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ error: 'Invalid booking ID.' });
    const booking = await Booking.findOneAndUpdate(
      { _id: req.params.id, status: 'confirmed' },
      { $set: { status: 'cancelled' } },
      { new: true }
    );
    if (!booking) return res.status(404).json({ error: 'Confirmed booking not found.' });
    await Event.updateOne({ _id: booking.event }, { $inc: { availableSeats: booking.seats } });
    res.json(booking);
  } catch (error) { next(error); }
});

module.exports = router;

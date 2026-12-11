const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
    attendeeName: { type: String, required: true, trim: true, maxlength: 100 },
    attendeeEmail: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
    seats: { type: Number, required: true, min: 1, validate: Number.isInteger },
    status: { type: String, enum: ['confirmed', 'cancelled'], default: 'confirmed' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Booking', bookingSchema);

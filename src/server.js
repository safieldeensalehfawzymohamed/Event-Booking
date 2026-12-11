require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const eventsRouter = require('./routes/events');
const bookingsRouter = require('./routes/bookings');

const app = express();
app.use(express.json({ limit: '20kb' }));

app.get('/', (req, res) => res.json({ name: 'Event Booking API', status: 'running' }));
app.get('/api/health', (req, res) => res.json({ status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' }));
app.use('/api/events', eventsRouter);
app.use('/api/bookings', bookingsRouter);
app.use((req, res) => res.status(404).json({ error: 'Route not found.' }));
app.use((error, req, res, next) => {
  console.error(error);
  if (error.name === 'ValidationError' || error.name === 'CastError') return res.status(400).json({ error: error.message });
  res.status(500).json({ error: 'Something went wrong on the server.' });
});

const port = Number(process.env.PORT) || 3000;
const mongoUri = process.env.MONGODB_URI;
if (!mongoUri) {
  console.error('MONGODB_URI is missing. Copy .env.example to .env and set your MongoDB connection string.');
  process.exit(1);
}

mongoose.connect(mongoUri)
  .then(() => app.listen(port, () => console.log(`Event Booking API listening at http://localhost:${port}`)))
  .catch((error) => {
    console.error('Could not connect to MongoDB:', error.message);
    process.exit(1);
  });

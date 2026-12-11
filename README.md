# Event Booking API

A small backend project written in **JavaScript** with Node.js, Express, and MongoDB. Postman can send requests to the API while you build a website or mobile app.

## What it does

- Creates and lists upcoming events, with a simple search
- Tracks event capacity and available seats
- Creates bookings and prevents the available seat count from going below zero
- Looks up bookings by attendee email and cancels bookings

## Get started

1. Install Node.js (which includes npm) if it is not already installed.
2. Install MongoDB locally, or create a MongoDB Atlas database and copy its connection string.
3. Open a terminal in this folder and install the packages:

   ```sh
   npm install
   ```

4. Copy `.env.example` to `.env`. Set `MONGODB_URI` to your MongoDB connection string. The example points to a local MongoDB server.
5. Start the API:

   ```sh
   npm run dev
   ```

   Or use `npm start` to run it without auto-restarting on file changes.

The server listens at `http://localhost:3000`. Check `http://localhost:3000/api/health` to see whether MongoDB connected.

## Try it with Postman

Import `postman/Event-Booking-API.postman_collection.json` into Postman. Run **Create event** first, copy its returned `_id` into the collection's `eventId` variable, then run **Book seats**. Copy the booking's `_id` into `bookingId` to try cancelling it. Update the example date if it is no longer in the future.

## API routes

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Check API and database status |
| GET | `/api/events` | List upcoming events; optional `?search=term` |
| GET | `/api/events/:id` | Get an event |
| POST | `/api/events` | Create an event |
| DELETE | `/api/events/:id` | Delete an event |
| POST | `/api/bookings` | Book one or more seats |
| GET | `/api/bookings?email=...` | Find bookings by attendee email |
| PATCH | `/api/bookings/:id/cancel` | Cancel a confirmed booking and return its seats |

### Example: create an event

Send `POST /api/events` with `Content-Type: application/json`:

```json
{
  "title": "JavaScript Meetup",
  "description": "An evening for JavaScript developers",
  "date": "2030-05-20T18:00:00.000Z",
  "location": "Community Hall",
  "capacity": 50,
  "price": 10
}
```

### Example: book seats

Send `POST /api/bookings` with a real event ID:

```json
{
  "eventId": "PASTE_EVENT_ID_HERE",
  "attendeeName": "Sam Example",
  "attendeeEmail": "sam@example.com",
  "seats": 2
}
```

## Project structure

```text
src/
  models/       MongoDB document shapes
  routes/       Express API routes
  server.js     App setup and database connection
postman/        Requests you can import into Postman
```

This is a learning starter: it does not yet include user accounts, organizer permissions, payment processing, or production deployment. Anyone who can reach this local API can currently create or delete events, so add authentication and authorization before putting it online.

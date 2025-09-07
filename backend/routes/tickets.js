const express = require('express');
const router = express.Router();
const QRCode = require('qrcode');
const Ticket = require('../models/Ticket');
const Event = require('../models/Event');

//testing
router.get('/test', (req, res) => {
  res.json({ message: 'Tickets route is working!' });
});

// POST /tickets/book - Book a ticket with QR code generation and seatLabel
router.post('/book', async (req, res) => {
  const { eventId, user, seatNumber } = req.body;

  // Check if seat is already taken for this event
  const existing = await Ticket.findOne({ eventId, seatNumber });
  if (existing) return res.status(400).json({ message: 'Seat already booked' });

  // Calculate alphanumeric seatLabel (e.g., "B3")
  const seatCols = 5; // Adjust if your seat grid changes
  const seatLabels = ['A', 'B', 'C', 'D', 'E'];
  const rowIdx = Math.floor((seatNumber - 1) / seatCols); // 0-based row
  const colIdx = (seatNumber - 1) % seatCols;             // 0-based col
  const seatLabel = seatLabels[colIdx] + (rowIdx + 1);

  // Generate QR code data (includes name and seatLabel!)
  const qrPayload = {
    eventId,
    user,
    seatLabel,
    seatNumber
  };
  const qrCode = await QRCode.toDataURL(JSON.stringify(qrPayload));

  // Create and store ticket
  const ticket = new Ticket({
    eventId,
    user,
    seatNumber,
    seatLabel, // Store alphanumeric seat name
    qrCode
  });

  await ticket.save();

  res.status(201).json(ticket);
});

// GET /tickets - List all tickets with populated event details
router.get('/', async (req, res) => {
  try {
    const tickets = await Ticket.find().populate('eventId');
    res.json(tickets);
  } catch (err) {
    res.status(500).json({ message: 'Server error fetching tickets' });
  }
});

module.exports = router;

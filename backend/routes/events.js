const express = require('express');
const router = express.Router();
const Event = require('../models/Event');

// GET /events - List all events
router.get('/', async (req, res) => {
  try {
    const events = await Event.find();
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: 'Server error fetching events' });
  }
});

// POST /events - Create a new event
router.post('/', async (req, res) => {
  const { name, date, time, seats } = req.body;
  if (!name || !date || !time || !seats) {
    return res.status(400).json({ message: 'Please provide name, date, time, and seats' });
  }

  const event = new Event({ name, date, time, seats });
  try {
    const savedEvent = await event.save();
    res.status(201).json(savedEvent);
  } catch (err) {
    res.status(500).json({ message: 'Server error creating event' });
  }
});

module.exports = router;

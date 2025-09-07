const mongoose = require('mongoose');

const TicketSchema = new mongoose.Schema({
  eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event' },
  user: String,
  
  seatLabel: String,
  qrCode: String, // base64 or QR link
});

module.exports = mongoose.model('Ticket', TicketSchema);

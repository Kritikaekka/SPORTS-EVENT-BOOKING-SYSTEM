const mongoose = require('mongoose');

const EventSchema = new mongoose.Schema({
  name: { type: String, required: true },
  date: { type: Date, required: true },    
  time: { type: String, required: true },  
  seats: { type: Number, required: true },
  bannerURL: {type: String, required: true}
});

module.exports = mongoose.model('Event', EventSchema);

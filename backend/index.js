const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const cors = require('cors');

// Import routes
const eventRoutes = require('./routes/events');
const ticketRoutes = require('./routes/tickets');

const app = express();

app.use(bodyParser.json());
app.use(cors());

// Register your API routes here
app.use('/events', eventRoutes);
app.use('/tickets', ticketRoutes);

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/Sports', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
}).then(() => {
  console.log('MongoDB connected');
  app.listen(5000, () => console.log('Server running on port 5000'));
}).catch(err => console.error(err));

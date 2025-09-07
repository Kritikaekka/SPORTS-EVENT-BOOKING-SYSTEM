let allEvents = [];
let bookedSeats = {};
let selectedSeats = []; // Array for multi-seat selection
let selectedEventId = null;
const seatRows = 6;
const seatCols = 5;
const seatLabels = ['A', 'B', 'C', 'D', 'E'];

// 1. Fetch events and render event cards
async function loadEvents() {
  const res = await fetch('http://localhost:5000/events');
  allEvents = await res.json();

  const eventListDiv = document.getElementById('event-list');
  eventListDiv.innerHTML = '';
  allEvents.forEach(event => {
    const card = document.createElement('div');
    card.className = 'event-card';
    card.innerHTML = `
      <img src="${event.bannerURL ? event.bannerURL : 'https://placehold.co/160x120?text=No+Image'}" alt="${event.name}" />

      <p>${event.name}</p>
      <p>${new Date(event.date).toLocaleDateString()}  ${event.time}</p>

      
    `;
    eventListDiv.appendChild(card);
  });

  // Fill the dropdown
  const dd = document.getElementById('event-dropdown');
  dd.innerHTML = allEvents.map(event =>
    `<option value="${event._id}">${event.name}</option>`
  ).join('');
  selectedEventId = allEvents.length > 0 ? allEvents._id : null;

  await loadBookedSeats();
  renderSeatGrid();
}

document.addEventListener('DOMContentLoaded', loadEvents);

// 2. Listen for event dropdown changes
document.getElementById('event-dropdown').addEventListener('change', async function(e) {
  selectedEventId = e.target.value;
  await loadBookedSeats();
  selectedSeats = [];
  renderSeatGrid();
});

// 3. Fetch booked seats for selected event
async function loadBookedSeats() {
  if (!selectedEventId) return;
  const res = await fetch('http://localhost:5000/tickets');
  const tickets = await res.json();
  bookedSeats = {};
  tickets.forEach(ticket => {
    if (ticket.eventId && ticket.eventId._id === selectedEventId) {
      bookedSeats[ticket.seatNumber] = true;
    }
  });
}

// 4. Render seat grid for multi-select
function renderSeatGrid() {
  const grid = document.getElementById('seat-grid');
  grid.innerHTML = '';
  for (let r = 0; r < seatRows; r++) {
    for (let c = 0; c < seatCols; c++) {
      const seatNum = r * seatCols + c + 1;
      const seatId = seatLabels[c] + (r + 1);
      let seatClass = 'seat available';
      if (bookedSeats[seatNum]) seatClass = 'seat booked';
      if (selectedSeats.some(s => s.num === seatNum)) seatClass = 'seat selected';

      const seat = document.createElement('div');
      seat.className = seatClass;
      seat.textContent = seatId;
      seat.dataset.seatNum = seatNum;
      seat.dataset.seatId = seatId;
      seat.title = bookedSeats[seatNum] ? 'Booked' : 'Available';

      seat.onclick = () => {
        if (bookedSeats[seatNum]) return;
        const idx = selectedSeats.findIndex(s => s.num === seatNum);
        if (idx >= 0) {
          selectedSeats.splice(idx, 1); // Deselect if selected
        } else {
          selectedSeats.push({ num: seatNum, id: seatId }); // Select
        }
        renderSeatGrid();
        document.getElementById('selected-seat-display').textContent =
          selectedSeats.length
            ? `Seats Selected: ${selectedSeats.map(s => s.id).join(', ')}`
            : '';
      };
      grid.appendChild(seat);
    }
  }
  if (!selectedSeats.length) {
    document.getElementById('selected-seat-display').textContent = '';
  }
}

// 5. Multi-seat booking logic
document.getElementById('book-btn').onclick = async function() {
  const nameVal = document.getElementById('username').value.trim();
  if (!nameVal) {
    document.getElementById('booking-message').textContent = 'Please enter your name.';
    return;
  }
  if (!selectedEventId || selectedSeats.length === 0) {
    document.getElementById('booking-message').textContent = 'Please select at least one seat.';
    return;
  }
  document.getElementById('book-btn').disabled = true;
  document.getElementById('booking-message').textContent = 'Booking...';

  // Book seats one-by-one (backend POST /tickets/book for each)
  let results = [];
  for (const seat of selectedSeats) {
    const res = await fetch('http://localhost:5000/tickets/book', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventId: selectedEventId,
        user: nameVal,
        seatNumbers: selectedSeats.map(s => s.num)
      })
    });
    const data = await res.json();
    results.push(data);
  }
  document.getElementById('book-btn').disabled = false;

  if (results.every(r => r._id)) {
    document.getElementById('booking-message').textContent = 'Tickets booked!';
    document.getElementById('qr-code-display').innerHTML =
      results.map(r => r.qrCode
        ? `<img src="${r.qrCode}" alt="Ticket QR Code" width="120" height="120" style="margin:4px;" />`
        : '').join('');
    selectedSeats = [];
    await loadBookedSeats();
    renderSeatGrid();
  } else {
    document.getElementById('booking-message').textContent =
      results.map(r => r.message || 'Booking failed.').join(' ');
    document.getElementById('qr-code-display').innerHTML = '';
  }
};

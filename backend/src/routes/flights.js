const express = require('express');
const { getFlights } = require('../data/flights');

const router = express.Router();

router.get('/search', (req, res) => {
  const { origin, destination, date, returnDate, adults = 1, cabin = 'economy' } = req.query;

  if (!origin || !destination) {
    return res.status(400).json({ error: 'origin e destination são obrigatórios' });
  }

  const all = getFlights();
  const now = new Date();

  let outbound;
  if (date) {
    const targetDate = date.slice(0, 10);
    outbound = all.filter(f =>
      f.origin === origin.toUpperCase() &&
      f.destination === destination.toUpperCase() &&
      f.departure.slice(0, 10) === targetDate &&
      f.status !== 'cancelled'
    );
  } else {
    // No date provided — return next 14 days so user can browse
    const cutoff = new Date(now);
    cutoff.setDate(now.getDate() + 14);
    outbound = all
      .filter(f =>
        f.origin === origin.toUpperCase() &&
        f.destination === destination.toUpperCase() &&
        new Date(f.departure) >= now &&
        new Date(f.departure) <= cutoff &&
        f.status !== 'cancelled'
      )
      .sort((a, b) => new Date(a.departure) - new Date(b.departure));
  }

  let returnFlights = [];
  if (returnDate) {
    const returnDateStr = returnDate.slice(0, 10);
    returnFlights = all.filter(f =>
      f.origin === destination.toUpperCase() &&
      f.destination === origin.toUpperCase() &&
      f.departure.slice(0, 10) === returnDateStr &&
      f.status !== 'cancelled'
    );
  }

  res.json({
    outbound,
    return: returnFlights,
    multiDate: !date,
    searchParams: { origin, destination, date: date || null, returnDate: returnDate || null, adults: Number(adults), cabin },
  });
});

router.get('/:id', (req, res) => {
  const flight = getFlights().find(f => f.id === req.params.id);
  if (!flight) return res.status(404).json({ error: 'Voo não encontrado' });
  const seats = generateSeatMap(flight.id);
  res.json({ ...flight, seats });
});

function generateSeatMap(flightId) {
  const rows = 28;
  const columns = ['A', 'B', 'C', 'D', 'E', 'F'];
  const businessRows = [1, 2, 3, 4];
  const emergencyRows = [14, 15];
  const seats = [];

  const seed = flightId.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const rng = (i) => ((seed * 1103515245 + 12345 + i * 7) & 0x7fffffff) % 100;

  for (let row = 1; row <= rows; row++) {
    for (const col of columns) {
      const isBusinessClass = businessRows.includes(row);
      if (isBusinessClass && (col === 'C' || col === 'D')) continue;

      const seatNum = `${row}${col}`;
      const idx = row * 10 + col.charCodeAt(0);
      const occupied = rng(idx) < 45;

      seats.push({
        id: `${flightId}-${seatNum}`,
        seatNumber: seatNum,
        row,
        column: col,
        class: isBusinessClass ? 'business' : 'economy',
        isWindow: col === 'A' || col === 'F',
        isAisle: col === 'C' || col === 'D',
        isMiddle: col === 'B' || col === 'E',
        isExtraLegroom: emergencyRows.includes(row),
        isOccupied: occupied,
        extraPrice: isBusinessClass ? 0 : emergencyRows.includes(row) ? 79 : col === 'A' || col === 'F' ? 39 : 0,
      });
    }
  }
  return seats;
}

module.exports = router;

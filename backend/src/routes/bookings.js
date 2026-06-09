const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { authMiddleware } = require('../middleware/auth');
const { bookings, users } = require('../data/users');
const { getFlights } = require('../data/flights');

const router = express.Router();

function generateCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

router.post('/', authMiddleware, (req, res) => {
  try {
    const { flightId, returnFlightId, cabin, passengers, paymentMethod } = req.body;

    if (!flightId || !passengers || passengers.length === 0) {
      return res.status(400).json({ error: 'Dados incompletos' });
    }

    const flight = getFlights().find(f => f.id === flightId);
    if (!flight) return res.status(404).json({ error: 'Voo não encontrado' });

    const pricePerPax = cabin === 'business' ? flight.priceBusiness : flight.priceEconomy;
    const total = pricePerPax * passengers.length;

    const booking = {
      id: uuidv4(),
      bookingCode: generateCode(),
      userId: req.user.id,
      flightId,
      returnFlightId: returnFlightId || null,
      cabin: cabin || 'economy',
      passengers,
      totalPrice: total,
      paymentMethod: paymentMethod || 'credit_card',
      status: 'confirmed',
      paymentStatus: 'paid',
      flight: {
        flightNumber: flight.flightNumber,
        origin: flight.origin,
        destination: flight.destination,
        departure: flight.departure,
        arrival: flight.arrival,
      },
      milesEarned: Math.floor(total * 0.08),
      createdAt: new Date().toISOString(),
    };

    bookings.push(booking);

    // Add miles to user
    const user = users.find(u => u.id === req.user.id);
    if (user) user.milesBalance = (user.milesBalance || 0) + booking.milesEarned;

    res.status(201).json(booking);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao criar reserva' });
  }
});

router.get('/', authMiddleware, (req, res) => {
  const userBookings = bookings.filter(b => b.userId === req.user.id);
  res.json(userBookings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
});

router.get('/:code', (req, res) => {
  const booking = bookings.find(
    b => b.bookingCode === req.params.code.toUpperCase() || b.id === req.params.code
  );
  if (!booking) return res.status(404).json({ error: 'Reserva não encontrada' });
  res.json(booking);
});

router.put('/:id/cancel', authMiddleware, (req, res) => {
  const booking = bookings.find(b => b.id === req.params.id && b.userId === req.user.id);
  if (!booking) return res.status(404).json({ error: 'Reserva não encontrada' });
  if (booking.status === 'cancelled') {
    return res.status(400).json({ error: 'Reserva já cancelada' });
  }
  booking.status = 'cancelled';
  booking.paymentStatus = 'refunded';
  res.json(booking);
});

module.exports = router;

const express = require('express');
const airports = require('../data/airports');

const router = express.Router();

function normalize(str) {
  return str.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

router.get('/', (req, res) => {
  const { q } = req.query;
  if (!q || q.length < 2) return res.json(airports);
  const term = normalize(q);
  const results = airports.filter(a =>
    normalize(a.iata).includes(term) ||
    normalize(a.city).includes(term) ||
    normalize(a.name).includes(term)
  );
  res.json(results.slice(0, 10));
});

module.exports = router;

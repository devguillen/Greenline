const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { users } = require('../data/users');
const { JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const {
      email, password, firstName, lastName,
      dateOfBirth, gender, nationality,
      motherName, fatherName,
      cpf, rg, rgExpeditor, rgDate,
      phone, phoneAlt,
      address,
    } = req.body;

    if (!email || !password || !firstName || !lastName) {
      return res.status(400).json({ error: 'Campos obrigatórios faltando' });
    }
    if (!cpf || !motherName) {
      return res.status(400).json({ error: 'CPF e nome da mãe são obrigatórios' });
    }
    if (users.find(u => u.email === email.toLowerCase())) {
      return res.status(409).json({ error: 'E-mail já cadastrado' });
    }
    if (cpf && users.find(u => u.cpf === cpf.replace(/\D/g, ''))) {
      return res.status(409).json({ error: 'CPF já cadastrado' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = {
      id: uuidv4(),
      email: email.toLowerCase(),
      passwordHash,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      dateOfBirth: dateOfBirth || null,
      gender: gender || null,
      nationality: nationality || 'Brasileira',
      motherName: motherName ? motherName.trim() : null,
      fatherName: fatherName ? fatherName.trim() : null,
      cpf: cpf ? cpf.replace(/\D/g, '') : null,
      rg: rg ? rg.trim() : null,
      rgExpeditor: rgExpeditor ? rgExpeditor.trim() : null,
      rgDate: rgDate || null,
      phone: phone ? phone.replace(/\D/g, '') : null,
      phoneAlt: phoneAlt ? phoneAlt.replace(/\D/g, '') : null,
      address: address || null,
      milesBalance: 0,
      tierLevel: 'standard',
      createdAt: new Date().toISOString(),
    };
    users.push(user);

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
    const { passwordHash: _, ...userSafe } = user;
    res.status(201).json({ token, user: userSafe });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro interno' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'E-mail e senha são obrigatórios' });
    }
    const user = users.find(u => u.email === email.toLowerCase());
    if (!user) {
      return res.status(401).json({ error: 'E-mail ou senha incorretos' });
    }
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'E-mail ou senha incorretos' });
    }
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
    const { passwordHash: _, ...userSafe } = user;
    res.json({ token, user: userSafe });
  } catch (err) {
    res.status(500).json({ error: 'Erro interno' });
  }
});

router.get('/me', require('../middleware/auth').authMiddleware, (req, res) => {
  const user = users.find(u => u.id === req.user.id);
  if (!user) return res.status(404).json({ error: 'Usuário não encontrado' });
  const { passwordHash: _, ...userSafe } = user;
  res.json(userSafe);
});

module.exports = router;

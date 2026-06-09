const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

const users = [];
const bookings = [];

async function seedUsers() {
  const hash = await bcrypt.hash('Demo1234!', 10);
  users.push({
    id: uuidv4(),
    email: 'demo@greenline.com.br',
    passwordHash: hash,
    firstName: 'João',
    lastName: 'Silva',
    dateOfBirth: '1990-05-15',
    gender: 'M',
    nationality: 'Brasileira',
    motherName: 'Maria das Graças Silva',
    fatherName: 'José da Silva',
    cpf: '12345678900',
    rg: '123456789',
    rgExpeditor: 'SSP/SP',
    rgDate: '2005-03-10',
    phone: '11912345678',
    phoneAlt: null,
    address: {
      cep: '01310100',
      street: 'Avenida Paulista',
      streetNumber: '1000',
      complement: 'Apto 42',
      neighborhood: 'Bela Vista',
      city: 'São Paulo',
      state: 'SP',
    },
    milesBalance: 15420,
    tierLevel: 'gold',
    createdAt: new Date().toISOString(),
  });
}

seedUsers();

module.exports = { users, bookings };

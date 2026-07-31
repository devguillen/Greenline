# ✈️ GreenLine Airlines

Site completo de companhia aérea com frontend React e backend Node.js.

## Demonstração

![Demonstração do fluxo de compra](docs/demo/greenline-demo.gif)

*Fluxo completo: login → busca de voos → seleção de assento → dados do passageiro → pagamento → reserva confirmada.*
Versão em vídeo (melhor qualidade): [`docs/demo/greenline-demo.mp4`](docs/demo/greenline-demo.mp4)

### Telas

| | |
|---|---|
| ![Home](docs/screenshots/01-home-hero.jpg) | ![Resultados de busca](docs/screenshots/06-resultados-voos.png) |
| **Home** — busca com autocomplete de aeroportos | **Resultados** — filtros, ordenação e detalhes do voo |
| ![Mapa de assentos](docs/screenshots/09-mapa-assentos.png) | ![Pagamento](docs/screenshots/11-pagamento.png) |
| **Assentos** — mapa da aeronave por cabine | **Pagamento** — cartão, PIX, boleto e GreenMiles |
| ![Confirmação](docs/screenshots/13-confirmacao.png) | ![Minhas viagens](docs/screenshots/15-minhas-viagens.png) |
| **Confirmação** — cartão de embarque com localizador | **Minhas viagens** — reservas, check-in e cancelamento |

Todas as capturas estão em [`docs/screenshots/`](docs/screenshots/) (desktop e mobile).

## Stack Tecnológica

| Camada     | Tecnologia                        | Inspiração       |
|------------|-----------------------------------|-----------------|
| Frontend   | React 18 + TypeScript + Tailwind  | GOL, LATAM, Azul|
| Backend    | Node.js + Express                 | Spring Boot API |
| Banco      | PostgreSQL (schema em /database/) | Oracle/PG padrão|
| Auth       | JWT + bcrypt                      | Padrão industry |
| State      | Zustand                           | —               |

## Estrutura

```
GreenLine/
├── database/        # Schema PostgreSQL completo
│   ├── schema.sql   # Todas as tabelas, índices, triggers, views
│   └── seed.sql     # Dados iniciais (aeroportos, aeronaves)
├── backend/         # API REST Node.js/Express
│   └── src/
│       ├── index.js          # Entry point (porta 3001)
│       ├── routes/auth.js    # POST /api/auth/login|register
│       ├── routes/flights.js # GET /api/flights/search
│       ├── routes/airports.js# GET /api/airports?q=
│       └── routes/bookings.js# CRUD /api/bookings
└── frontend/        # React SPA (porta 5173)
    └── src/
        ├── pages/   # Home, Busca, Assento, Passageiros, Pagamento, etc.
        ├── components/ # Header, Footer, FlightCard, SeatMap, etc.
        ├── store/   # Zustand (auth + booking state)
        └── api/     # Axios client
```

## Como Rodar

### 1. Backend
```bash
cd backend
npm install
node src/index.js
# API disponível em: http://localhost:3001
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
# Site disponível em: http://localhost:5173
```

## Conta Demo
- Email: `demo@greenline.com.br`
- Senha: `Demo1234!`

## Endpoints da API

| Método | Endpoint                          | Descrição               |
|--------|-----------------------------------|-------------------------|
| POST   | /api/auth/register                | Cadastrar usuário        |
| POST   | /api/auth/login                   | Login                   |
| GET    | /api/auth/me                      | Perfil (auth)           |
| GET    | /api/airports?q=                  | Buscar aeroportos        |
| GET    | /api/flights/search               | Buscar voos             |
| GET    | /api/flights/:id                  | Detalhes + mapa assentos|
| POST   | /api/bookings                     | Criar reserva (auth)    |
| GET    | /api/bookings                     | Minhas reservas (auth)  |
| PUT    | /api/bookings/:id/cancel          | Cancelar (auth)         |

## Banco de Dados (PostgreSQL)

O arquivo `database/schema.sql` contém:
- 13 tabelas: users, airports, aircraft, seats, flights, bookings, passengers, payments, check_ins, baggage, miles_transactions, promotions, notifications
- Índices otimizados para busca de voos
- Triggers de `updated_at` automático
- View `vw_flight_search` para queries otimizadas
- Audit log completo

Para usar com PostgreSQL real:
```bash
psql -U postgres -c "CREATE DATABASE greenline;"
psql -U postgres -d greenline -f database/schema.sql
psql -U postgres -d greenline -f database/seed.sql
```

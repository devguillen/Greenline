-- ============================================================
-- GreenLine Airlines - Database Schema
-- PostgreSQL 15+
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- AIRPORTS
-- ============================================================
CREATE TABLE airports (
    id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    iata_code    CHAR(3)      UNIQUE NOT NULL,
    icao_code    CHAR(4)      UNIQUE,
    name         VARCHAR(255) NOT NULL,
    city         VARCHAR(100) NOT NULL,
    state        VARCHAR(100),
    country      VARCHAR(100) NOT NULL DEFAULT 'Brasil',
    latitude     DECIMAL(10, 7),
    longitude    DECIMAL(10, 7),
    timezone     VARCHAR(50)  NOT NULL DEFAULT 'America/Sao_Paulo',
    is_active    BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_airports_iata ON airports(iata_code);
CREATE INDEX idx_airports_city ON airports(city);

-- ============================================================
-- AIRCRAFT
-- ============================================================
CREATE TABLE aircraft (
    id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    registration     VARCHAR(10)  UNIQUE NOT NULL,   -- PT-XYZ
    model            VARCHAR(100) NOT NULL,           -- B737-800, A320neo
    manufacturer     VARCHAR(100) NOT NULL,           -- Boeing, Airbus
    total_seats      SMALLINT     NOT NULL,
    economy_seats    SMALLINT     NOT NULL,
    business_seats   SMALLINT     NOT NULL DEFAULT 0,
    first_class_seats SMALLINT    NOT NULL DEFAULT 0,
    year_manufactured SMALLINT,
    is_active        BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at       TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ============================================================
-- SEATS (template per aircraft model)
-- ============================================================
CREATE TABLE seats (
    id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    aircraft_id      UUID         NOT NULL REFERENCES aircraft(id) ON DELETE CASCADE,
    seat_number      VARCHAR(5)   NOT NULL,    -- 1A, 14F, etc.
    row_number       SMALLINT     NOT NULL,
    column_letter    CHAR(1)      NOT NULL,
    cabin_class      VARCHAR(20)  NOT NULL CHECK (cabin_class IN ('economy', 'business', 'first')),
    is_window        BOOLEAN      NOT NULL DEFAULT FALSE,
    is_aisle         BOOLEAN      NOT NULL DEFAULT FALSE,
    is_middle        BOOLEAN      NOT NULL DEFAULT FALSE,
    is_extra_legroom BOOLEAN      NOT NULL DEFAULT FALSE,
    is_emergency_exit BOOLEAN     NOT NULL DEFAULT FALSE,
    UNIQUE (aircraft_id, seat_number)
);

CREATE INDEX idx_seats_aircraft ON seats(aircraft_id);
CREATE INDEX idx_seats_class ON seats(aircraft_id, cabin_class);

-- ============================================================
-- USERS
-- ============================================================
CREATE TABLE users (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email           VARCHAR(255) UNIQUE NOT NULL,
    password_hash   VARCHAR(255) NOT NULL,
    first_name      VARCHAR(100) NOT NULL,
    last_name       VARCHAR(100) NOT NULL,
    cpf             VARCHAR(14)  UNIQUE,               -- 000.000.000-00
    phone           VARCHAR(20),
    date_of_birth   DATE,
    nationality     VARCHAR(100) NOT NULL DEFAULT 'Brasileira',
    passport_number VARCHAR(20),
    miles_balance   INTEGER      NOT NULL DEFAULT 0,
    tier_level      VARCHAR(20)  NOT NULL DEFAULT 'standard' CHECK (tier_level IN ('standard','silver','gold','platinum')),
    is_active       BOOLEAN      NOT NULL DEFAULT TRUE,
    email_verified  BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_email    ON users(email);
CREATE INDEX idx_users_cpf      ON users(cpf);

-- ============================================================
-- FLIGHTS
-- ============================================================
CREATE TABLE flights (
    id                      UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    flight_number           VARCHAR(10)   NOT NULL,            -- GL1234
    origin_airport_id       UUID          NOT NULL REFERENCES airports(id),
    destination_airport_id  UUID          NOT NULL REFERENCES airports(id),
    aircraft_id             UUID          NOT NULL REFERENCES aircraft(id),
    departure_datetime      TIMESTAMPTZ   NOT NULL,
    arrival_datetime        TIMESTAMPTZ   NOT NULL,
    duration_minutes        SMALLINT      NOT NULL,
    status                  VARCHAR(20)   NOT NULL DEFAULT 'scheduled'
                                CHECK (status IN ('scheduled','boarding','departed','arrived','cancelled','delayed')),
    -- Pricing (in BRL)
    price_economy           NUMERIC(10,2) NOT NULL,
    price_business          NUMERIC(10,2),
    price_first_class       NUMERIC(10,2),
    -- Seat availability cache (updated by trigger)
    available_economy       SMALLINT      NOT NULL DEFAULT 0,
    available_business      SMALLINT      NOT NULL DEFAULT 0,
    -- Operational
    gate                    VARCHAR(10),
    terminal                VARCHAR(10),
    baggage_allowance_kg    SMALLINT      NOT NULL DEFAULT 23,
    is_codeshare            BOOLEAN       NOT NULL DEFAULT FALSE,
    created_at              TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    CHECK (departure_datetime < arrival_datetime),
    CHECK (origin_airport_id <> destination_airport_id)
);

CREATE INDEX idx_flights_number     ON flights(flight_number);
CREATE INDEX idx_flights_origin     ON flights(origin_airport_id, departure_datetime);
CREATE INDEX idx_flights_dest       ON flights(destination_airport_id);
CREATE INDEX idx_flights_departure  ON flights(departure_datetime);
CREATE INDEX idx_flights_search     ON flights(origin_airport_id, destination_airport_id, departure_datetime, status);

-- ============================================================
-- BOOKINGS
-- ============================================================
CREATE TABLE bookings (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_code    CHAR(6)      UNIQUE NOT NULL,       -- PNR code e.g. GR4X2A
    user_id         UUID         REFERENCES users(id) ON DELETE SET NULL,
    outbound_flight_id UUID      NOT NULL REFERENCES flights(id),
    return_flight_id   UUID      REFERENCES flights(id),  -- NULL for one-way
    cabin_class     VARCHAR(20)  NOT NULL DEFAULT 'economy',
    total_price     NUMERIC(10,2) NOT NULL,
    taxes           NUMERIC(10,2) NOT NULL DEFAULT 0,
    discount        NUMERIC(10,2) NOT NULL DEFAULT 0,
    status          VARCHAR(20)  NOT NULL DEFAULT 'confirmed'
                        CHECK (status IN ('pending','confirmed','cancelled','completed','no_show')),
    payment_status  VARCHAR(20)  NOT NULL DEFAULT 'pending'
                        CHECK (payment_status IN ('pending','paid','refunded','failed')),
    miles_earned    INTEGER      NOT NULL DEFAULT 0,
    miles_used      INTEGER      NOT NULL DEFAULT 0,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_bookings_code    ON bookings(booking_code);
CREATE INDEX idx_bookings_user    ON bookings(user_id);
CREATE INDEX idx_bookings_flight  ON bookings(outbound_flight_id);
CREATE INDEX idx_bookings_status  ON bookings(status, payment_status);

-- ============================================================
-- PASSENGERS (multiple per booking)
-- ============================================================
CREATE TABLE passengers (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id          UUID         NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    first_name          VARCHAR(100) NOT NULL,
    last_name           VARCHAR(100) NOT NULL,
    cpf                 VARCHAR(14),
    passport_number     VARCHAR(20),
    date_of_birth       DATE         NOT NULL,
    passenger_type      VARCHAR(20)  NOT NULL DEFAULT 'adult'
                            CHECK (passenger_type IN ('adult','child','infant')),
    nationality         VARCHAR(100) NOT NULL DEFAULT 'Brasileira',
    -- Seat assignments
    outbound_seat_id    UUID         REFERENCES seats(id),
    return_seat_id      UUID         REFERENCES seats(id),
    -- Preferences
    meal_preference     VARCHAR(50)  CHECK (meal_preference IN ('standard','vegetarian','vegan','kosher','halal','child','diabetic')),
    special_assistance  VARCHAR(255),
    is_primary_contact  BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_passengers_booking ON passengers(booking_id);
CREATE INDEX idx_passengers_cpf     ON passengers(cpf);

-- ============================================================
-- PAYMENTS
-- ============================================================
CREATE TABLE payments (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id      UUID          NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    amount          NUMERIC(10,2) NOT NULL,
    currency        CHAR(3)       NOT NULL DEFAULT 'BRL',
    payment_method  VARCHAR(50)   NOT NULL
                        CHECK (payment_method IN ('credit_card','debit_card','pix','boleto','miles')),
    status          VARCHAR(20)   NOT NULL DEFAULT 'pending'
                        CHECK (status IN ('pending','approved','declined','refunded','chargeback')),
    -- Card details (tokenized)
    card_last_four  CHAR(4),
    card_brand      VARCHAR(20),
    installments    SMALLINT      NOT NULL DEFAULT 1,
    -- PIX
    pix_key         VARCHAR(255),
    -- External transaction
    gateway_txn_id  VARCHAR(255),
    gateway_name    VARCHAR(50)   DEFAULT 'stripe',
    -- Timestamps
    paid_at         TIMESTAMPTZ,
    refunded_at     TIMESTAMPTZ,
    created_at      TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_payments_booking ON payments(booking_id);
CREATE INDEX idx_payments_status  ON payments(status);

-- ============================================================
-- CHECK-IN
-- ============================================================
CREATE TABLE check_ins (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    passenger_id        UUID        NOT NULL REFERENCES passengers(id) ON DELETE CASCADE,
    flight_id           UUID        NOT NULL REFERENCES flights(id),
    boarding_pass_code  VARCHAR(50) UNIQUE NOT NULL,
    seat_number         VARCHAR(5),
    gate                VARCHAR(10),
    boarding_group      CHAR(1),
    checked_in_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    is_mobile           BOOLEAN     NOT NULL DEFAULT FALSE,
    UNIQUE (passenger_id, flight_id)
);

-- ============================================================
-- BAGGAGE
-- ============================================================
CREATE TABLE baggage (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    passenger_id    UUID         NOT NULL REFERENCES passengers(id) ON DELETE CASCADE,
    flight_id       UUID         NOT NULL REFERENCES flights(id),
    tag_number      VARCHAR(20)  UNIQUE,
    weight_kg       DECIMAL(5,2),
    status          VARCHAR(30)  NOT NULL DEFAULT 'checked_in'
                        CHECK (status IN ('checked_in','loaded','in_transit','arrived','claimed','lost','delayed')),
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ============================================================
-- MILES PROGRAM (GreenMiles)
-- ============================================================
CREATE TABLE miles_transactions (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id             UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    booking_id          UUID        REFERENCES bookings(id) ON DELETE SET NULL,
    transaction_type    VARCHAR(20) NOT NULL CHECK (transaction_type IN ('earned','redeemed','bonus','expired','adjusted')),
    amount              INTEGER     NOT NULL,
    balance_after       INTEGER     NOT NULL,
    description         TEXT,
    expires_at          DATE,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_miles_user ON miles_transactions(user_id, created_at DESC);

-- ============================================================
-- PROMOTIONS
-- ============================================================
CREATE TABLE promotions (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code            VARCHAR(20)   UNIQUE NOT NULL,
    description     TEXT,
    discount_type   VARCHAR(20)   NOT NULL CHECK (discount_type IN ('percentage','fixed','miles_bonus')),
    discount_value  NUMERIC(10,2) NOT NULL,
    min_fare        NUMERIC(10,2),
    max_uses        INTEGER,
    uses_count      INTEGER       NOT NULL DEFAULT 0,
    valid_from      TIMESTAMPTZ   NOT NULL,
    valid_until     TIMESTAMPTZ   NOT NULL,
    applicable_routes TEXT[],     -- NULL = all routes
    is_active       BOOLEAN       NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- ============================================================
-- NOTIFICATIONS
-- ============================================================
CREATE TABLE notifications (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id     UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type        VARCHAR(50) NOT NULL, -- booking_confirmed, flight_reminder, check_in_open, etc.
    title       VARCHAR(255) NOT NULL,
    message     TEXT        NOT NULL,
    is_read     BOOLEAN     NOT NULL DEFAULT FALSE,
    booking_id  UUID        REFERENCES bookings(id),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notifications_user ON notifications(user_id, is_read, created_at DESC);

-- ============================================================
-- AUDIT LOG
-- ============================================================
CREATE TABLE audit_log (
    id          BIGSERIAL PRIMARY KEY,
    table_name  VARCHAR(100) NOT NULL,
    record_id   UUID         NOT NULL,
    action      VARCHAR(10)  NOT NULL CHECK (action IN ('INSERT','UPDATE','DELETE')),
    old_data    JSONB,
    new_data    JSONB,
    user_id     UUID         REFERENCES users(id),
    ip_address  INET,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_table  ON audit_log(table_name, record_id);
CREATE INDEX idx_audit_user   ON audit_log(user_id);

-- ============================================================
-- TRIGGERS — updated_at
-- ============================================================
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_flights_updated_at
    BEFORE UPDATE ON flights
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_bookings_updated_at
    BEFORE UPDATE ON bookings
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- VIEWS
-- ============================================================
CREATE VIEW vw_flight_search AS
SELECT
    f.id,
    f.flight_number,
    f.departure_datetime,
    f.arrival_datetime,
    f.duration_minutes,
    f.status,
    f.price_economy,
    f.price_business,
    f.available_economy,
    f.available_business,
    f.gate,
    f.terminal,
    f.baggage_allowance_kg,
    o.iata_code   AS origin_iata,
    o.city        AS origin_city,
    o.name        AS origin_airport,
    d.iata_code   AS dest_iata,
    d.city        AS dest_city,
    d.name        AS dest_airport,
    ac.model      AS aircraft_model,
    ac.manufacturer AS aircraft_manufacturer
FROM flights f
JOIN airports o  ON o.id = f.origin_airport_id
JOIN airports d  ON d.id = f.destination_airport_id
JOIN aircraft ac ON ac.id = f.aircraft_id;

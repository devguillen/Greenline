-- ============================================================
-- GreenLine Airlines - Seed Data
-- ============================================================

-- AIRPORTS
INSERT INTO airports (iata_code, icao_code, name, city, state, latitude, longitude) VALUES
('GRU', 'SBGR', 'Aeroporto Internacional de Guarulhos', 'São Paulo', 'SP', -23.4356, -46.4731),
('CGH', 'SBSP', 'Aeroporto de Congonhas', 'São Paulo', 'SP', -23.6261, -46.6558),
('GIG', 'SBGL', 'Aeroporto Internacional do Galeão', 'Rio de Janeiro', 'RJ', -22.8099, -43.2505),
('SDU', 'SBRJ', 'Aeroporto Santos Dumont', 'Rio de Janeiro', 'RJ', -22.9105, -43.1631),
('BSB', 'SBBR', 'Aeroporto Internacional de Brasília', 'Brasília', 'DF', -15.8711, -47.9186),
('SSA', 'SBSV', 'Aeroporto Internacional de Salvador', 'Salvador', 'BA', -12.9086, -38.3225),
('FOR', 'SBFZ', 'Aeroporto Internacional de Fortaleza', 'Fortaleza', 'CE', -3.7762, -38.5326),
('REC', 'SBRF', 'Aeroporto Internacional do Recife', 'Recife', 'PE', -8.1265, -34.9238),
('POA', 'SBPA', 'Aeroporto Internacional de Porto Alegre', 'Porto Alegre', 'RS', -29.9944, -51.1713),
('CWB', 'SBCT', 'Aeroporto Internacional de Curitiba', 'Curitiba', 'PR', -25.5285, -49.1758),
('BEL', 'SBBE', 'Aeroporto Internacional de Belém', 'Belém', 'PA', -1.3792, -48.4762),
('MAO', 'SBEG', 'Aeroporto Internacional de Manaus', 'Manaus', 'AM', -3.0386, -60.0498),
('FLN', 'SBFL', 'Aeroporto Internacional de Florianópolis', 'Florianópolis', 'SC', -27.6702, -48.5525),
('MCZ', 'SBMO', 'Aeroporto Internacional de Maceió', 'Maceió', 'AL', -9.5108, -35.7917),
('NAT', 'SBNT', 'Aeroporto Internacional de Natal', 'Natal', 'RN', -5.9114, -35.2477),
('VIX', 'SBVT', 'Aeroporto de Vitória', 'Vitória', 'ES', -20.2581, -40.2861),
('GYN', 'SBGO', 'Aeroporto de Goiânia', 'Goiânia', 'GO', -16.6320, -49.2207),
('THE', 'SBTE', 'Aeroporto Internacional de Teresina', 'Teresina', 'PI', -5.0598, -42.8235),
('CGB', 'SBCY', 'Aeroporto Internacional de Cuiabá', 'Cuiabá', 'MT', -15.6529, -56.1166),
('CGR', 'SBCG', 'Aeroporto Internacional de Campo Grande', 'Campo Grande', 'MS', -20.4688, -54.6725);

-- AIRCRAFT
INSERT INTO aircraft (registration, model, manufacturer, total_seats, economy_seats, business_seats, year_manufactured) VALUES
('PR-GTA', 'B737-800', 'Boeing', 162, 138, 24, 2018),
('PR-GTB', 'B737-800', 'Boeing', 162, 138, 24, 2019),
('PR-GTC', 'A320neo', 'Airbus', 150, 126, 24, 2020),
('PR-GTD', 'A320neo', 'Airbus', 150, 126, 24, 2021),
('PR-GTE', 'B737 MAX 8', 'Boeing', 166, 144, 22, 2022),
('PR-GTF', 'A321neo', 'Airbus', 180, 156, 24, 2022),
('PR-GTG', 'B737 MAX 8', 'Boeing', 166, 144, 22, 2023),
('PR-GTH', 'A320neo', 'Airbus', 150, 126, 24, 2023);

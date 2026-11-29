-- ========================================================
-- Rezepte-API: Datenbankschema & Beispieldaten
-- Woche 2 · Aufgabe 2.1
-- ========================================================

-- 1. Tabellen anlegen (in richtiger Reihenfolge)

CREATE TABLE IF NOT EXISTS rezepte (
    id SERIAL PRIMARY KEY,
    titel VARCHAR(255) NOT NULL,
    minuten INT,
    portionen INT,
    vegetarisch BOOLEAN DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS zutaten (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE
);

-- Zwischentabelle für die n:m-Beziehung
CREATE TABLE IF NOT EXISTS rezept_zutaten (
    rezept_id INT NOT NULL REFERENCES rezepte(id) ON DELETE CASCADE,
    zutat_id INT NOT NULL REFERENCES zutaten(id) ON DELETE CASCADE,
    menge VARCHAR(100),
    PRIMARY KEY (rezept_id, zutat_id)
);

-- ========================================================
-- 2. Beispieldaten einfügen
-- ========================================================

-- Rezepte
INSERT INTO rezepte (titel, minuten, portionen, vegetarisch) VALUES
('Spaghetti Carbonara', 20, 2, FALSE),
('Linsen-Curry',        35, 4, TRUE),
('Avocado Toast',       10, 1, TRUE)
ON CONFLICT DO NOTHING;

-- Zutaten (jede nur einmal!)
INSERT INTO zutaten (name) VALUES
('Spaghetti'),
('Ei'),
('Speck'),
('Linsen'),
('Kokosmilch'),
('Zwiebel'),
('Sauerteigbrot'),
('Avocado'),
('Zitrone')
ON CONFLICT (name) DO NOTHING;

-- Verknüpfungen (Zutaten pro Rezept mit Mengen)
INSERT INTO rezept_zutaten (rezept_id, zutat_id, menge) VALUES
-- Spaghetti Carbonara (id: 1)
(1, 1, '200 g'),
(1, 2, '2 Stück'),
(1, 3, '100 g'),
-- Linsen-Curry (id: 2)
(2, 4, '250 g'),
(2, 5, '400 ml'),
(2, 6, '1 Stück'),
-- Avocado Toast (id: 3)
(3, 7, '2 Scheiben'),
(3, 8, '1 Stück'),
(3, 9, '1 Spritzer')
ON CONFLICT (rezept_id, zutat_id) DO NOTHING;

-- ========================================================
-- 3. Beispiel-Abfragen (Aufgabe 4 & 5)
-- ========================================================

-- Alle Rezepte
-- SELECT * FROM rezepte;

-- Rezepte mit max. 30 Minuten
-- SELECT * FROM rezepte WHERE minuten <= 30;

-- Zutaten eines Rezepts per JOIN über die Zwischentabelle
-- SELECT r.titel, z.name, rz.menge
-- FROM rezepte r
-- JOIN rezept_zutaten rz ON rz.rezept_id = r.id
-- JOIN zutaten z ON z.id = rz.zutat_id
-- WHERE r.id = 1;

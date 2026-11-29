-- ========================================================
-- Rezepte-API: Datenbankschema & Beispieldaten
-- Woche 2 · Aufgaben 2.1 - 2.3
-- ========================================================

CREATE TABLE IF NOT EXISTS rezepte (
    id SERIAL PRIMARY KEY,
    titel VARCHAR(255) NOT NULL,
    minuten INT,
    portionen INT,
    vegetarisch BOOLEAN DEFAULT FALSE
);

-- Jedes Rezept nur einmal mit demselben Titel (Groß-/Kleinschreibung egal)
CREATE UNIQUE INDEX IF NOT EXISTS rezepte_titel_unique ON rezepte (lower(titel));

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

-- Indizes für schnelle JOIN-Abfragen
CREATE INDEX IF NOT EXISTS rezept_zutaten_rezept_id_idx ON rezept_zutaten (rezept_id);
CREATE INDEX IF NOT EXISTS rezept_zutaten_zutat_id_idx ON rezept_zutaten (zutat_id);

-- ========================================================
-- Beispieldaten einfügen
-- ========================================================

-- Rezepte
INSERT INTO rezepte (titel, minuten, portionen, vegetarisch) VALUES
    ('Spaghetti Carbonara', 20, 2, FALSE),
    ('Linsen-Curry',        35, 4, TRUE),
    ('Avocado Toast',       10, 1, TRUE)
ON CONFLICT DO NOTHING;

-- Zutaten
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

-- Verknüpfungen (Zutaten pro Rezept mit Mengenangaben)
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

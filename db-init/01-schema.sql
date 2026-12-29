-- Tabellen für die Rezepte-API (wird beim ersten Start automatisch ausgeführt)

CREATE TABLE IF NOT EXISTS rezepte (
    id SERIAL PRIMARY KEY,
    titel VARCHAR(255) NOT NULL,
    minuten INT,
    portionen INT,
    vegetarisch BOOLEAN DEFAULT FALSE
);

CREATE UNIQUE INDEX IF NOT EXISTS rezepte_titel_unique ON rezepte (lower(titel));

CREATE TABLE IF NOT EXISTS zutaten (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS rezept_zutaten (
    rezept_id INT NOT NULL REFERENCES rezepte(id) ON DELETE CASCADE,
    zutat_id INT NOT NULL REFERENCES zutaten(id) ON DELETE CASCADE,
    menge VARCHAR(100),
    PRIMARY KEY (rezept_id, zutat_id)
);

CREATE INDEX IF NOT EXISTS rezept_zutaten_rezept_id_idx ON rezept_zutaten (rezept_id);
CREATE INDEX IF NOT EXISTS rezept_zutaten_zutat_id_idx ON rezept_zutaten (zutat_id);

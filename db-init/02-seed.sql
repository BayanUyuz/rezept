-- Beispieldaten (läuft alphabetisch nach 01-schema.sql)

INSERT INTO rezepte (titel, minuten, portionen, vegetarisch) VALUES
    ('Spaghetti Carbonara', 20, 2, FALSE),
    ('Linsen-Curry',        35, 4, TRUE),
    ('Avocado Toast',       10, 1, TRUE)
ON CONFLICT DO NOTHING;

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

INSERT INTO rezept_zutaten (rezept_id, zutat_id, menge) VALUES
    (1, 1, '200 g'),
    (1, 2, '2 Stück'),
    (1, 3, '100 g'),
    (2, 4, '250 g'),
    (2, 5, '400 ml'),
    (2, 6, '1 Stück'),
    (3, 7, '2 Scheiben'),
    (3, 8, '1 Stück'),
    (3, 9, '1 Spritzer')
ON CONFLICT (rezept_id, zutat_id) DO NOTHING;

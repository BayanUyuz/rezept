import { getPostgresPool } from "./pool.postgres.ts";
import type { Rezept } from "./recipe.service.ts";

const pool = getPostgresPool();

// Alle Rezepte flach aus der Datenbank lesen (optional gefiltert nach maxMinuten)
export async function getAllRecipes(maxMinuten?: number): Promise<Rezept[]> {
  if (maxMinuten !== undefined && !isNaN(maxMinuten)) {
    const res = await pool.query(
      "SELECT id, titel, minuten, portionen, vegetarisch FROM rezepte WHERE minuten <= $1 ORDER BY id",
      [maxMinuten]
    );
    return res.rows;
  }
  const res = await pool.query(
    "SELECT id, titel, minuten, portionen, vegetarisch FROM rezepte ORDER BY id"
  );
  return res.rows;
}

// Ein Rezept anlegen (parametrisierte Query mit RETURNING)
export async function createRecipe(daten: {
  titel: string;
  minuten: number;
  portionen: number;
  vegetarisch?: boolean;
}): Promise<Rezept> {
  const res = await pool.query(
    "INSERT INTO rezepte (titel, minuten, portionen, vegetarisch) VALUES ($1, $2, $3, $4) RETURNING id, titel, minuten, portionen, vegetarisch",
    [daten.titel, daten.minuten, daten.portionen, daten.vegetarisch ?? false]
  );
  return res.rows[0];
}

// Ein Rezept MIT seinen Zutaten lesen (zwei getrennte Queries)
export async function getRecipeById(id: number): Promise<Rezept | null> {
  // 1) Das Rezept abrufen
  const rezeptRes = await pool.query(
    "SELECT id, titel, minuten, portionen, vegetarisch FROM rezepte WHERE id = $1",
    [id]
  );

  if (rezeptRes.rows.length === 0) {
    return null;
  }

  const rezept = rezeptRes.rows[0];

  // 2) Die Zutaten per JOIN über die Zwischentabelle abrufen
  const zutatenRes = await pool.query(
    `SELECT z.name, rz.menge
     FROM rezept_zutaten rz
     JOIN zutaten z ON z.id = rz.zutat_id
     WHERE rz.rezept_id = $1`,
    [id]
  );

  return {
    ...rezept,
    zutaten: zutatenRes.rows,
  };
}

// Ein Rezept löschen (ON DELETE CASCADE löscht die Verknüpfungen automatisch)
export async function deleteRecipe(id: number): Promise<boolean> {
  const res = await pool.query("DELETE FROM rezepte WHERE id = $1", [id]);
  return (res.rowCount ?? 0) > 0;
}

// Bonus: Rezept aktualisieren (UPDATE)
export async function updateRecipe(
  id: number,
  daten: { titel?: string; minuten?: number; portionen?: number; vegetarisch?: boolean }
): Promise<Rezept | null> {
  const current = await pool.query("SELECT * FROM rezepte WHERE id = $1", [id]);
  if (current.rows.length === 0) return null;

  const neuTitel = daten.titel ?? current.rows[0].titel;
  const neuMinuten = daten.minuten ?? current.rows[0].minuten;
  const neuPortionen = daten.portionen ?? current.rows[0].portionen;
  const neuVegetarisch = daten.vegetarisch ?? current.rows[0].vegetarisch;

  const res = await pool.query(
    "UPDATE rezepte SET titel = $1, minuten = $2, portionen = $3, vegetarisch = $4 WHERE id = $5 RETURNING id, titel, minuten, portionen, vegetarisch",
    [neuTitel, neuMinuten, neuPortionen, neuVegetarisch, id]
  );
  return res.rows[0];
}

// Bonus: Zutat zu einem Rezept verknüpfen
export async function addZutatToRecipe(
  rezeptId: number,
  zutatId: number,
  menge: string
): Promise<void> {
  await pool.query(
    "INSERT INTO rezept_zutaten (rezept_id, zutat_id, menge) VALUES ($1, $2, $3) ON CONFLICT (rezept_id, zutat_id) DO UPDATE SET menge = EXCLUDED.menge",
    [rezeptId, zutatId, menge]
  );
}

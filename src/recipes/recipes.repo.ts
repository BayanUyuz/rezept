import { DatabaseError } from "pg";
import getPostgresPool from "../utils/pool.postgres.ts";
import type { Rezept, NewRecipe } from "./recipes.service.ts";
import { RecipeAlreadyExistsError } from "./recipes.errors.ts";

const pool = getPostgresPool();

// Alle Rezepte abfragen (optional gefiltert nach maxMinuten)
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

// Suche nach Rezepten (analog zu searchBook in express-demo)
export async function searchRecipes(query: string): Promise<Rezept[]> {
  const res = await pool.query(
    "SELECT id, titel, minuten, portionen, vegetarisch FROM rezepte WHERE titel ILIKE $1 ORDER BY id",
    [`%${query}%`]
  );
  return res.rows;
}

// Ein Rezept MIT Zutaten laden (zwei Queries, um Rezepte und Zutaten sauber zu strukturieren)
export async function getRecipeById(id: number): Promise<Rezept | null> {
  // 1) Basis-Rezept laden
  const rezeptRes = await pool.query(
    "SELECT id, titel, minuten, portionen, vegetarisch FROM rezepte WHERE id = $1",
    [id]
  );

  if (rezeptRes.rows.length === 0) {
    return null;
  }

  const rezept = rezeptRes.rows[0];

  // 2) Zutaten per JOIN über Zwischentabelle laden
  const zutatenRes = await pool.query(
    `SELECT z.id, z.name, rz.menge
     FROM rezept_zutaten rz
     JOIN zutaten z ON z.id = rz.zutat_id
     WHERE rz.rezept_id = $1
     ORDER BY z.id`,
    [id]
  );

  return {
    ...rezept,
    zutaten: zutatenRes.rows,
  };
}

// Neues Rezept anlegen (parametrisiert mit RETURNING)
export async function createRecipe(recipe: NewRecipe): Promise<Rezept> {
  try {
    const res = await pool.query(
      "INSERT INTO rezepte (titel, minuten, portionen, vegetarisch) VALUES ($1, $2, $3, $4) RETURNING id, titel, minuten, portionen, vegetarisch",
      [recipe.titel, recipe.minuten, recipe.portionen, recipe.vegetarisch ?? false]
    );
    return res.rows[0];
  } catch (error) {
    if (error instanceof DatabaseError && error.code === "23505") {
      throw new RecipeAlreadyExistsError(recipe.titel);
    }
    throw error;
  }
}

// Rezept aktualisieren (UPDATE)
export async function updateRecipe(
  id: number,
  daten: Partial<NewRecipe>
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

// Rezept löschen (ON DELETE CASCADE löscht verknüpfte Zutatenzeilen in rezept_zutaten)
export async function deleteRecipe(id: number): Promise<boolean> {
  const res = await pool.query("DELETE FROM rezepte WHERE id = $1", [id]);
  return (res.rowCount ?? 0) > 0;
}

// Zutat zu einem Rezept hinzufügen / Menge aktualisieren
export async function addZutatToRecipe(
  rezeptId: number,
  zutatId: number,
  menge: string
): Promise<void> {
  await pool.query(
    `INSERT INTO rezept_zutaten (rezept_id, zutat_id, menge)
     VALUES ($1, $2, $3)
     ON CONFLICT (rezept_id, zutat_id)
     DO UPDATE SET menge = EXCLUDED.menge`,
    [rezeptId, zutatId, menge]
  );
}

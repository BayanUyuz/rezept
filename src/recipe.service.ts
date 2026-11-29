import { RecipeNotFoundError, ValidationError } from "./errors.ts";
import {
  getAllRecipes as getAllFromDb,
  getRecipeById as getByIdFromDb,
  createRecipe as createInDb,
  deleteRecipe as deleteInDb,
  updateRecipe as updateInDb,
  addZutatToRecipe as addZutatInDb
} from "./recipe.repo.ts";

export type Zutat = {
  name: string;
  menge: string;
};

export type Rezept = {
  id: number;
  titel: string;
  minuten: number;
  portionen: number;
  vegetarisch?: boolean;
  zutaten?: Zutat[];
};

export async function getAllRecipes(maxMinuten?: number): Promise<Rezept[]> {
  return getAllFromDb(maxMinuten);
}

export async function getRecipeById(id: number): Promise<Rezept> {
  const rezept = await getByIdFromDb(id);
  if (!rezept) {
    throw new RecipeNotFoundError(id);
  }
  return rezept;
}

export async function createRecipe(daten: {
  titel: string;
  minuten: number;
  portionen: number;
  vegetarisch?: boolean;
}): Promise<Rezept> {
  if (!daten.titel || daten.titel.trim() === "") {
    throw new ValidationError("Ein Rezept braucht einen Titel");
  }
  if (daten.minuten === undefined || Number(daten.minuten) <= 0) {
    throw new ValidationError("Zubereitungszeit in Minuten muss größer als 0 sein");
  }
  if (daten.portionen === undefined || Number(daten.portionen) <= 0) {
    throw new ValidationError("Portionen müssen mindestens 1 sein");
  }

  return createInDb({
    titel: daten.titel.trim(),
    minuten: Number(daten.minuten),
    portionen: Number(daten.portionen),
    vegetarisch: Boolean(daten.vegetarisch)
  });
}

export async function deleteRecipe(id: number): Promise<boolean> {
  const geloescht = await deleteInDb(id);
  if (!geloescht) {
    throw new RecipeNotFoundError(id);
  }
  return true;
}

// Bonus: Rezept aktualisieren
export async function updateRecipe(
  id: number,
  daten: { titel?: string; minuten?: number; portionen?: number; vegetarisch?: boolean }
): Promise<Rezept> {
  const aktualisiert = await updateInDb(id, daten);
  if (!aktualisiert) {
    throw new RecipeNotFoundError(id);
  }
  return aktualisiert;
}

// Bonus: Zutat hinzufügen
export async function addZutatToRecipe(
  rezeptId: number,
  zutatId: number,
  menge: string
): Promise<void> {
  // Prüfen, ob das Rezept überhaupt existiert
  await getRecipeById(rezeptId);
  await addZutatInDb(rezeptId, zutatId, menge);
}

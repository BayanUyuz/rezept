import {
  RecipeNotFoundError,
  RecipeDataInvalidError,
} from "./recipes.errors.ts";
import {
  getAllRecipes as getAllRecipesRepo,
  searchRecipes as searchRecipesRepo,
  getRecipeById as getRecipeByIdRepo,
  createRecipe as createRecipeRepo,
  updateRecipe as updateRecipeRepo,
  deleteRecipe as deleteRecipeRepo,
  addZutatToRecipe as addZutatToRecipeRepo,
} from "./recipes.repo.ts";

export interface Zutat {
  id?: number;
  name: string;
  menge: string;
}

export interface Rezept {
  id: number;
  titel: string;
  minuten: number;
  portionen: number;
  vegetarisch?: boolean;
  zutaten?: Zutat[];
}

export type NewRecipe = Omit<Rezept, "id" | "zutaten">;

export async function getAllRecipes(maxMinuten?: number): Promise<Rezept[]> {
  return await getAllRecipesRepo(maxMinuten);
}

export async function searchRecipes(query: string): Promise<Rezept[]> {
  if (!query || !query.trim()) {
    throw new RecipeDataInvalidError("Der Suchbegriff darf nicht leer sein.");
  }
  return await searchRecipesRepo(query.trim());
}

export async function getRecipeById(id: number): Promise<Rezept> {
  const recipe = await getRecipeByIdRepo(id);
  if (!recipe) {
    throw new RecipeNotFoundError(id);
  }
  return recipe;
}

export async function createRecipe(data: unknown): Promise<Rezept> {
  const validated = validateNewRecipe(data);
  return await createRecipeRepo(validated);
}

export async function updateRecipe(
  id: number,
  data: unknown
): Promise<Rezept> {
  if (typeof data !== "object" || data === null) {
    throw new RecipeDataInvalidError("Der Request-Body muss ein JSON-Objekt sein.");
  }

  const recipe = await updateRecipeRepo(id, data as Partial<NewRecipe>);
  if (!recipe) {
    throw new RecipeNotFoundError(id);
  }
  return recipe;
}

export async function deleteRecipe(id: number): Promise<boolean> {
  const deleted = await deleteRecipeRepo(id);
  if (!deleted) {
    throw new RecipeNotFoundError(id);
  }
  return true;
}

export async function addZutatToRecipe(
  rezeptId: number,
  zutatId: number,
  menge: string
): Promise<void> {
  // Sicherstellen, dass das Rezept existiert
  await getRecipeById(rezeptId);

  if (!zutatId || isNaN(zutatId)) {
    throw new RecipeDataInvalidError("Gültige zutatId erforderlich.");
  }
  if (!menge || !menge.trim()) {
    throw new RecipeDataInvalidError("Mengenangabe ist erforderlich (z.B. '200 g').");
  }

  await addZutatToRecipeRepo(rezeptId, zutatId, menge.trim());
}

// Validiert die Rohdaten aus dem Request-Body vor der Persistierung
function validateNewRecipe(data: unknown): NewRecipe {
  if (typeof data !== "object" || data === null) {
    throw new RecipeDataInvalidError("Der Request-Body muss ein JSON-Objekt sein.");
  }

  const { titel, minuten, portionen, vegetarisch } = data as Record<string, unknown>;

  if (typeof titel !== "string" || !titel.trim()) {
    throw new RecipeDataInvalidError("Ein Rezept braucht einen gültigen Titel.");
  }

  const min = Number(minuten);
  if (isNaN(min) || min <= 0) {
    throw new RecipeDataInvalidError("Zubereitungszeit in Minuten muss eine Zahl größer als 0 sein.");
  }

  const port = Number(portionen);
  if (isNaN(port) || port <= 0) {
    throw new RecipeDataInvalidError("Portionen müssen eine Zahl größer als 0 sein.");
  }

  return {
    titel: titel.trim(),
    minuten: min,
    portionen: port,
    vegetarisch: Boolean(vegetarisch),
  };
}

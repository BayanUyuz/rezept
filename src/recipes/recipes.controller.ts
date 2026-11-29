import type { Request, Response, NextFunction } from "express";
import {
  getAllRecipes,
  searchRecipes,
  getRecipeById,
  createRecipe,
  updateRecipe,
  deleteRecipe,
  addZutatToRecipe,
} from "./recipes.service.ts";
import { sendSuccess } from "../utils/sendSuccess.ts";

export async function getRecipesHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const maxMinuten = req.query.maxMinuten ? Number(req.query.maxMinuten) : undefined;
    const recipes = await getAllRecipes(maxMinuten);
    sendSuccess(res, recipes);
  } catch (error) {
    next(error);
  }
}

export async function searchRecipesHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const query = String(req.query.query || req.query.q || "");
    const recipes = await searchRecipes(query);
    sendSuccess(res, recipes);
  } catch (error) {
    next(error);
  }
}

export async function getRecipeHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = Number(req.params.id);
    const recipe = await getRecipeById(id);
    sendSuccess(res, recipe);
  } catch (error) {
    next(error);
  }
}

export async function createRecipeHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const created = await createRecipe(req.body);
    sendSuccess(res, created, 201);
  } catch (error) {
    next(error);
  }
}

export async function updateRecipeHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = Number(req.params.id);
    const updated = await updateRecipe(id, req.body);
    sendSuccess(res, updated);
  } catch (error) {
    next(error);
  }
}

export async function deleteRecipeHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = Number(req.params.id);
    await deleteRecipe(id);
    sendSuccess(res, null, 204);
  } catch (error) {
    next(error);
  }
}

export async function addZutatHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const rezeptId = Number(req.params.id);
    const { zutatId, menge } = req.body;
    await addZutatToRecipe(rezeptId, Number(zutatId), String(menge || ""));
    sendSuccess(res, { message: "Zutat erfolgreich hinzugefügt" }, 201);
  } catch (error) {
    next(error);
  }
}

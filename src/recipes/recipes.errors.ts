import type { Request, Response, NextFunction } from "express";

export class RecipeNotFoundError extends Error {
  status = 404;

  constructor(recipeId: number | string) {
    super(`Rezept nicht gefunden. ID: ${recipeId}`);
    this.name = new.target.name;
  }
}

export class ValidationError extends Error {
  status = 400;

  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

export class RecipeDataInvalidError extends ValidationError {
  constructor(reason: string) {
    super(`Ungültige Rezeptdaten. ${reason}`);
  }
}

export class RecipeAlreadyExistsError extends Error {
  status = 409;

  constructor(title: string) {
    super(`Rezept existiert bereits mit dem Titel: ${title}`);
    this.name = new.target.name;
  }
}

// Scoped Error-Handler für das Rezepte-Modul (analog zu handleBookErrors in express-demo)
export function handleRecipeErrors(
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (err instanceof RecipeNotFoundError) {
    return res.status(404).json({ error: err.message, fehler: err.message });
  }
  if (err instanceof ValidationError || err instanceof RecipeDataInvalidError) {
    return res.status(400).json({ error: err.message, fehler: err.message });
  }
  if (err instanceof RecipeAlreadyExistsError) {
    return res.status(409).json({ error: err.message, fehler: err.message });
  }

  next(err);
}

import { Router } from "express";
import {
  getRecipesHandler,
  getRecipeHandler,
  createRecipeHandler,
  deleteRecipeHandler,
  updateRecipeHandler,
  addZutatHandler
} from "./recipe.controller.ts";
import { requireApiKey } from "./auth.middleware.ts";

const router = Router();

router.get("/", getRecipesHandler);
router.get("/:id", getRecipeHandler);
router.post("/", createRecipeHandler);
router.put("/:id", requireApiKey, updateRecipeHandler);
router.delete("/:id", requireApiKey, deleteRecipeHandler);

// Bonus: Zutat zu Rezept hinzufügen
router.post("/:id/zutaten", requireApiKey, addZutatHandler);

export default router;

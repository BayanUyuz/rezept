import { Router } from "express";
import {
  getRecipesHandler,
  searchRecipesHandler,
  getRecipeHandler,
  createRecipeHandler,
  updateRecipeHandler,
  deleteRecipeHandler,
  addZutatHandler,
} from "./recipes.controller.ts";
import { checkApiKey } from "../middlewares/checkApiKey.ts";
import { handleRecipeErrors } from "./recipes.errors.ts";

const router = Router();

/**
 * @openapi
 * /recipes:
 *   get:
 *     summary: Alle Rezepte holen (optional gefiltert nach maxMinuten)
 *     parameters:
 *       - in: query
 *         name: maxMinuten
 *         schema:
 *           type: integer
 *         description: Maximale Zubereitungszeit in Minuten
 *     responses:
 *       200:
 *         description: Liste aller Rezepte
 */
router.get("/", getRecipesHandler);

/**
 * @openapi
 * /recipes/search:
 *   get:
 *     summary: Rezepte nach Titel suchen
 *     parameters:
 *       - in: query
 *         name: query
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Gefundene Rezepte
 *       400:
 *         description: Suchbegriff fehlt
 */
router.get("/search", searchRecipesHandler);

/**
 * @openapi
 * /recipes/{id}:
 *   get:
 *     summary: Einzelnes Rezept mit seinen Zutaten per ID holen
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Rezept inkl. zutaten-Array
 *       404:
 *         description: Rezept nicht gefunden
 */
router.get("/:id", getRecipeHandler);

/**
 * @openapi
 * /recipes:
 *   post:
 *     summary: Neues Rezept anlegen
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - titel
 *               - minuten
 *               - portionen
 *             properties:
 *               titel:
 *                 type: string
 *               minuten:
 *                 type: integer
 *               portionen:
 *                 type: integer
 *               vegetarisch:
 *                 type: boolean
 *     responses:
 *       201:
 *         description: Angelegtes Rezept
 *       400:
 *         description: Ungültige Rezeptdaten
 */
router.post("/", createRecipeHandler);

/**
 * @openapi
 * /recipes/{id}:
 *   put:
 *     summary: Rezept aktualisieren (erfordert API-Key)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *       - in: header
 *         name: x-api-key
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Aktualisiertes Rezept
 *       401:
 *         description: Nicht autorisiert
 *       404:
 *         description: Rezept nicht gefunden
 */
router.put("/:id", checkApiKey, updateRecipeHandler);

/**
 * @openapi
 * /recipes/{id}:
 *   delete:
 *     summary: Rezept löschen (erfordert API-Key)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *       - in: header
 *         name: x-api-key
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Erfolgreich gelöscht
 *       401:
 *         description: Nicht autorisiert
 *       404:
 *         description: Rezept nicht gefunden
 */
router.delete("/:id", checkApiKey, deleteRecipeHandler);

/**
 * @openapi
 * /recipes/{id}/zutaten:
 *   post:
 *     summary: Zutat zu Rezept hinzufügen (erfordert API-Key)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *       - in: header
 *         name: x-api-key
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - zutatId
 *               - menge
 *             properties:
 *               zutatId:
 *                 type: integer
 *               menge:
 *                 type: string
 *     responses:
 *       201:
 *         description: Zutat hinzugefügt
 *       401:
 *         description: Nicht autorisiert
 *       404:
 *         description: Rezept nicht gefunden
 */
router.post("/:id/zutaten", checkApiKey, addZutatHandler);

// Modul-interner Error Handler
router.use(handleRecipeErrors);

export default router;

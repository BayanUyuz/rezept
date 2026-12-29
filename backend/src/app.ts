import express, { type NextFunction, type Request, type Response } from "express";
import recipesRouter from "./recipes/recipes.router.ts";
import { logger } from "./middlewares/logger.ts";
import morgan from "morgan";
import swaggerJSDoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import getPostgresPool from "./utils/pool.postgres.ts";

// OpenAPI / Swagger Konfiguration (analog zu express-demo)
const swaggerSpec = swaggerJSDoc({
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Rezepte-API",
      version: "2.0.0",
      description: "RESTful Express & PostgreSQL API für Kochrezepte und Zutaten",
    },
  },
  apis: [`${import.meta.dirname}/**/*.router.ts`],
});

const app = express();

// Swagger-UI Dokumentation über Cloud-CDN bereitstellen
const CDN = "https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14";
app.get("/doc", (req: Request, res: Response) => res.redirect("/docs"));
app.use(
  "/docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    customCssUrl: `${CDN}/swagger-ui.min.css`,
    customJs: [
      `${CDN}/swagger-ui-bundle.min.js`,
      `${CDN}/swagger-ui-standalone-preset.min.js`,
    ],
  })
);

app.use(logger);
app.use(morgan("dev"));
app.use(express.json());

// Begrüßung (Woche 1)
app.get("/", (req: Request, res: Response) => {
  res.send("Willkommen bei der Rezepte-API 👋");
});

// Health-Check (Woche 1)
app.get("/health", (req: Request, res: Response) => {
  res.status(200).json({ status: "ok" });
});

// Status-Check (Woche 2 / express-demo Standard)
app.get("/status", (req: Request, res: Response) => {
  res.status(200).json({ message: "Server is running." });
});

// DB-Smoke-Test (SELECT NOW())
app.get("/date", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pool = getPostgresPool();
    const dbResponse = await pool.query("SELECT NOW()");
    res.status(200).json(dbResponse.rows[0]);
  } catch (err) {
    next(err);
  }
});

// Absichtlicher Absturz zum Testen des Error Handlings
app.get("/crash", () => {
  throw new Error("Absichtlicher Absturz zum Testen");
});

// Rezepte-Routen (beide Pfade unterstützt)
app.use("/recipes", recipesRouter);
app.use("/rezepte", recipesRouter);

// 404-Fallback für nicht existierende Routen
app.use((req: Request, res: Response) => {
  res.status(404).json({
    error: `Route ${req.originalUrl} not found.`,
    fehler: `Route ${req.method} ${req.url} existiert nicht`,
  });
});

// Zentraler Error-Handler
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof SyntaxError && "body" in err) {
    return res.status(400).json({ error: "Invalid JSON in request body.", fehler: "Ungültiges JSON im Body" });
  }

  const status = typeof err.status === "number" ? err.status : 500;
  console.error(`[Error]: ${err.message || err}`);

  res.status(status).json({
    error: err.message || "Internal server error.",
    fehler: err.message || "Interner Serverfehler",
  });
});

export default app;

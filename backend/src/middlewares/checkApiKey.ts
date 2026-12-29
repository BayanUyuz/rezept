import type { Request, Response, NextFunction } from "express";

const VALID_KEYS = ["geheim123", "123456"];

export function checkApiKey(req: Request, res: Response, next: NextFunction) {
  const queryKey = req.query.apiKey as string | undefined;
  const headerKey = req.header("x-api-key");
  const key = headerKey || queryKey;

  if (!key) {
    return res.status(401).json({
      error: "API Key missing!",
      fehler: "Nicht autorisiert: API Key fehlt"
    });
  }

  if (!VALID_KEYS.includes(key)) {
    return res.status(401).json({
      error: "API Key invalid!",
      fehler: "Nicht autorisiert: Ungültiger API Key"
    });
  }

  next();
}

export const requireApiKey = checkApiKey;

import type { Response } from "express";

export function sendSuccess<T>(res: Response, data: T, code = 200) {
  if (code === 204) {
    return res.status(204).send();
  }
  return res.status(code).json(data);
}

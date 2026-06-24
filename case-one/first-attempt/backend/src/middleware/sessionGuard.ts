import { Request, Response, NextFunction } from "express";
import { UnauthorizedError } from "../types/domain";

export function requireAuthenticatedSession(
  request: Request,
  _response: Response,
  next: NextFunction,
): void {
  if (!request.session?.userId) {
    next(new UnauthorizedError());
    return;
  }
  next();
}

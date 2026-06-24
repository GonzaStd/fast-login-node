import { Request, Response, NextFunction } from "express";
import { AppError } from "../types/domain";

export function handleError(
  error: Error,
  request: Request,
  response: Response,
  _next: NextFunction,
): void {
  logErrorInternally(error, request);

  if (error instanceof AppError) {
    response.status(error.statusCode).json({ error: error.clientMessage });
    return;
  }

  response.status(500).json({ error: "An unexpected error occurred" });
}

function logErrorInternally(error: Error, request: Request): void {
  console.error({
    timestamp: new Date().toISOString(),
    method: request.method,
    path: request.path,
    errorType: error.name,
    message: error.message,
    stack: error.stack,
  });
}

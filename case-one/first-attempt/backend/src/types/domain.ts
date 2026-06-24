export interface StoredUser {
  id: string;
  username: string;
  email: string;
  passwordHash: string;
  createdAt: Date;
}

export interface PublicUser {
  id: string;
  username: string;
  email: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  username: string;
  email: string;
  password: string;
}

export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly clientMessage: string,
    public readonly internalDetail?: string,
  ) {
    super(internalDetail ?? clientMessage);
    this.name = "AppError";
  }
}

export class ValidationError extends AppError {
  constructor(clientMessage: string) {
    super(400, clientMessage);
    this.name = "ValidationError";
  }
}

export class AuthenticationError extends AppError {
  constructor() {
    super(401, "Invalid credentials");
    this.name = "AuthenticationError";
  }
}

export class ConflictError extends AppError {
  constructor(clientMessage: string) {
    super(409, clientMessage);
    this.name = "ConflictError";
  }
}

export class UnauthorizedError extends AppError {
  constructor() {
    super(401, "Authentication required");
    this.name = "UnauthorizedError";
  }
}

declare module "express-session" {
  interface SessionData {
    userId: string;
    username: string;
  }
}

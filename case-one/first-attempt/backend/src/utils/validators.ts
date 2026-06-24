import validator from "validator";
import { ValidationError } from "../types/domain";

const USERNAME_MIN_LENGTH = 3;
const USERNAME_MAX_LENGTH = 30;
const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_LENGTH = 128;

export function validateEmail(rawEmail: unknown): string {
  if (typeof rawEmail !== "string") {
    throw new ValidationError("Email must be a string");
  }

  const normalizedEmail = validator.normalizeEmail(rawEmail.trim());

  if (!normalizedEmail || !validator.isEmail(normalizedEmail)) {
    throw new ValidationError("Invalid email address");
  }

  return normalizedEmail;
}

export function validateUsername(rawUsername: unknown): string {
  if (typeof rawUsername !== "string") {
    throw new ValidationError("Username must be a string");
  }

  const trimmedUsername = rawUsername.trim();

  if (trimmedUsername.length < USERNAME_MIN_LENGTH) {
    throw new ValidationError(
      `Username must be at least ${USERNAME_MIN_LENGTH} characters`,
    );
  }

  if (trimmedUsername.length > USERNAME_MAX_LENGTH) {
    throw new ValidationError(
      `Username must be at most ${USERNAME_MAX_LENGTH} characters`,
    );
  }

  if (!validator.isAlphanumeric(trimmedUsername, "en-US", { ignore: "_-" })) {
    throw new ValidationError(
      "Username may only contain letters, numbers, underscores, and hyphens",
    );
  }

  return trimmedUsername;
}

export function validatePassword(rawPassword: unknown): string {
  if (typeof rawPassword !== "string") {
    throw new ValidationError("Password must be a string");
  }

  if (rawPassword.length < PASSWORD_MIN_LENGTH) {
    throw new ValidationError(
      `Password must be at least ${PASSWORD_MIN_LENGTH} characters`,
    );
  }

  if (rawPassword.length > PASSWORD_MAX_LENGTH) {
    throw new ValidationError(
      `Password must be at most ${PASSWORD_MAX_LENGTH} characters`,
    );
  }

  const hasUppercase = /[A-Z]/.test(rawPassword);
  const hasLowercase = /[a-z]/.test(rawPassword);
  const hasDigit = /\d/.test(rawPassword);

  if (!hasUppercase || !hasLowercase || !hasDigit) {
    throw new ValidationError(
      "Password must contain at least one uppercase letter, one lowercase letter, and one digit",
    );
  }

  return rawPassword;
}

export function validateLoginInput(body: unknown): {
  email: string;
  password: string;
} {
  if (typeof body !== "object" || body === null) {
    throw new ValidationError("Request body must be a JSON object");
  }

  const { email, password } = body as Record<string, unknown>;

  return {
    email: validateEmail(email),
    password: validatePassword(password),
  };
}

export function validateRegisterInput(body: unknown): {
  username: string;
  email: string;
  password: string;
} {
  if (typeof body !== "object" || body === null) {
    throw new ValidationError("Request body must be a JSON object");
  }

  const { username, email, password } = body as Record<string, unknown>;

  return {
    username: validateUsername(username),
    email: validateEmail(email),
    password: validatePassword(password),
  };
}

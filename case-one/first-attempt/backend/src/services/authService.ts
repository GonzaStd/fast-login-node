import { Session } from "express-session";
import {
  AuthenticationError,
  ConflictError,
  PublicUser,
  StoredUser,
} from "../types/domain";
import { hashPassword, verifyPassword } from "./passwordService";
import {
  createUser,
  emailIsAlreadyRegistered,
  findUserByEmail,
  usernameIsAlreadyTaken,
} from "../storage/userStore";

export async function registerUser(
  username: string,
  email: string,
  password: string,
): Promise<PublicUser> {
  if (emailIsAlreadyRegistered(email)) {
    throw new ConflictError("An account with this email already exists");
  }

  if (usernameIsAlreadyTaken(username)) {
    throw new ConflictError("This username is already taken");
  }

  const passwordHash = await hashPassword(password);
  const createdUser = createUser(username, email, passwordHash);

  return toPublicUser(createdUser);
}

export async function authenticateUser(
  email: string,
  password: string,
): Promise<PublicUser> {
  const existingUser = findUserByEmail(email);

  if (!existingUser) {
    await performDummyVerification();
    throw new AuthenticationError();
  }

  const isPasswordValid = await verifyPassword(password, existingUser.passwordHash);

  if (!isPasswordValid) {
    throw new AuthenticationError();
  }

  return toPublicUser(existingUser);
}

export function populateSession(
  session: Session & Partial<{ userId: string; username: string }>,
  user: PublicUser,
): void {
  session.userId = user.id;
  session.username = user.username;
}

export function clearSession(
  session: Session & Partial<{ userId: string; username: string }>,
): Promise<void> {
  return new Promise((resolve, reject) => {
    session.destroy((error) => {
      if (error) reject(error);
      else resolve();
    });
  });
}

function toPublicUser(user: StoredUser): PublicUser {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
  };
}

async function performDummyVerification(): Promise<void> {
  const dummyHash =
    "$argon2id$v=19$m=65536,t=3,p=4$dummysaltdummysalt$dummyhashvaluedummyhashvaluedummyhashvalue";
  await verifyPassword("dummy-password", dummyHash).catch(() => {});
}

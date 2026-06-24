import crypto from "crypto";
import { StoredUser } from "../types/domain";

const usersByEmail = new Map<string, StoredUser>();
const usersById = new Map<string, StoredUser>();

export function findUserByEmail(email: string): StoredUser | undefined {
  return usersByEmail.get(email.toLowerCase());
}

export function findUserById(id: string): StoredUser | undefined {
  return usersById.get(id);
}

export function emailIsAlreadyRegistered(email: string): boolean {
  return usersByEmail.has(email.toLowerCase());
}

export function usernameIsAlreadyTaken(username: string): boolean {
  for (const user of usersByEmail.values()) {
    if (user.username.toLowerCase() === username.toLowerCase()) {
      return true;
    }
  }
  return false;
}

export function createUser(
  username: string,
  email: string,
  passwordHash: string,
): StoredUser {
  const newUser: StoredUser = {
    id: crypto.randomUUID(),
    username,
    email: email.toLowerCase(),
    passwordHash,
    createdAt: new Date(),
  };

  usersByEmail.set(newUser.email, newUser);
  usersById.set(newUser.id, newUser);

  return newUser;
}

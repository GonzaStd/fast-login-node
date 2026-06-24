import { Router, Request, Response, NextFunction } from "express";
import {
  authenticateUser,
  clearSession,
  populateSession,
  registerUser,
} from "../services/authService";
import { validateLoginInput, validateRegisterInput } from "../utils/validators";
import { loginRateLimiter, registerRateLimiter } from "../middleware/rateLimiter";
import { requireAuthenticatedSession } from "../middleware/sessionGuard";
import { findUserById } from "../storage/userStore";
import { UnauthorizedError } from "../types/domain";

export const authRouter = Router();

authRouter.post(
  "/register",
  registerRateLimiter,
  async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { username, email, password } = validateRegisterInput(request.body);
      const createdUser = await registerUser(username, email, password);
      response.status(201).json({ user: createdUser });
    } catch (error) {
      next(error);
    }
  },
);

authRouter.post(
  "/login",
  loginRateLimiter,
  async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { email, password } = validateLoginInput(request.body);
      const authenticatedUser = await authenticateUser(email, password);

      await new Promise<void>((resolve, reject) => {
        request.session.regenerate((error) => {
          if (error) reject(error);
          else resolve();
        });
      });

      populateSession(request.session, authenticatedUser);

      response.status(200).json({ user: authenticatedUser });
    } catch (error) {
      next(error);
    }
  },
);

authRouter.post(
  "/logout",
  requireAuthenticatedSession,
  async (request: Request, response: Response, next: NextFunction) => {
    try {
      await clearSession(request.session);
      response.clearCookie("sessionId");
      response.status(200).json({ message: "Logged out successfully" });
    } catch (error) {
      next(error);
    }
  },
);

authRouter.get(
  "/me",
  requireAuthenticatedSession,
  (request: Request, response: Response, next: NextFunction) => {
    try {
      const userId = request.session.userId;
      if (!userId) {
        throw new UnauthorizedError();
      }

      const currentUser = findUserById(userId);
      if (!currentUser) {
        throw new UnauthorizedError();
      }

      response.status(200).json({
        user: {
          id: currentUser.id,
          username: currentUser.username,
          email: currentUser.email,
        },
      });
    } catch (error) {
      next(error);
    }
  },
);

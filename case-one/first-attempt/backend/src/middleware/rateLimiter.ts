import rateLimit from "express-rate-limit";
import { environment } from "../config/environment";

export const loginRateLimiter = rateLimit({
  windowMs: environment.rateLimit.loginRateWindowMinutes * 60 * 1000,
  max: environment.rateLimit.loginMaxAttempts,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: {
    error: `Too many login attempts. Please wait ${environment.rateLimit.loginRateWindowMinutes} minutes before trying again.`,
  },
  keyGenerator: (request) => {
    return request.ip ?? "unknown";
  },
});

export const registerRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Too many registration attempts. Please try again later.",
  },
  keyGenerator: (request) => {
    return request.ip ?? "unknown";
  },
});

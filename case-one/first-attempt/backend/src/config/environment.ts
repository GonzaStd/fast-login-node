import dotenv from "dotenv";

dotenv.config();

function requireEnvVariable(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function parsePositiveInteger(value: string | undefined, fallback: number): number {
  const parsed = parseInt(value ?? "", 10);
  return isNaN(parsed) || parsed <= 0 ? fallback : parsed;
}

export const environment = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: parsePositiveInteger(process.env.PORT, 3000),
  isProduction: process.env.NODE_ENV === "production",

  session: {
    secret: requireEnvVariable("SESSION_SECRET"),
    maxAgeMs: parsePositiveInteger(process.env.SESSION_MAX_AGE_MS, 3_600_000),
  },

  rateLimit: {
    loginMaxAttempts: parsePositiveInteger(process.env.LOGIN_MAX_ATTEMPTS, 5),
    loginRateWindowMinutes: parsePositiveInteger(process.env.LOGIN_RATE_WINDOW_MINUTES, 15),
  },
} as const;

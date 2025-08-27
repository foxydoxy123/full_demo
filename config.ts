import { z } from "zod";

// Environment validation schema
const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.string().default("5000"),
  DATABASE_URL: z.string().optional(),
  // Security configurations
  JWT_SECRET: z.string().default("pak-investment-portal-secret-2025"),
  BCRYPT_ROUNDS: z.string().default("12"),
  RATE_LIMIT_WINDOW_MS: z.string().default("900000"), // 15 minutes
  RATE_LIMIT_MAX_REQUESTS: z.string().default("100"),
  MAX_REQUEST_SIZE: z.string().default("10mb"),
  // API configurations
  API_VERSION: z.string().default("v1"),
  ENABLE_CORS: z.string().default("true"),
  CORS_ORIGINS: z.string().default("*"),
  // Logging
  LOG_LEVEL: z.enum(["error", "warn", "info", "debug"]).default("info"),
  ENABLE_REQUEST_LOGGING: z.string().default("true"),
});

// Parse and validate environment variables
const env = envSchema.parse(process.env);

export const config = {
  // Server
  isDevelopment: env.NODE_ENV === "development",
  isProduction: env.NODE_ENV === "production",
  port: parseInt(env.PORT),
  
  // Database
  databaseUrl: env.DATABASE_URL,
  
  // Security
  jwt: {
    secret: env.JWT_SECRET,
    expiresIn: "24h",
  },
  bcrypt: {
    rounds: parseInt(env.BCRYPT_ROUNDS),
  },
  rateLimit: {
    windowMs: parseInt(env.RATE_LIMIT_WINDOW_MS),
    max: parseInt(env.RATE_LIMIT_MAX_REQUESTS),
  },
  maxRequestSize: env.MAX_REQUEST_SIZE,
  
  // API
  api: {
    version: env.API_VERSION,
    prefix: `/api/${env.API_VERSION}`,
  },
  
  // CORS
  cors: {
    enabled: env.ENABLE_CORS === "true",
    origins: env.CORS_ORIGINS === "*" ? "*" : env.CORS_ORIGINS.split(","),
  },
  
  // Logging
  logging: {
    level: env.LOG_LEVEL,
    enableRequestLogging: env.ENABLE_REQUEST_LOGGING === "true",
  },
  
  // Pakistani Federal specific
  federal: {
    governmentId: "GOV-PAK-2025",
    supportedLanguages: ["en", "ur"],
    timezone: "Asia/Karachi",
    currency: "PKR",
  },
} as const;

export type Config = typeof config;
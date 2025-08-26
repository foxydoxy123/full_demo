import rateLimit from "express-rate-limit";
import helmet from "helmet";
import cors from "cors";
import { z } from "zod";
import type { Request, Response, NextFunction } from "express";
import { config } from "../config";

// Rate limiting configuration
export const createRateLimit = () => rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  message: {
    error: "Too many requests from this IP, please try again later.",
    retryAfter: Math.ceil(config.rateLimit.windowMs / 1000),
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    // Skip rate limiting for health checks in development
    return config.isDevelopment && req.path === "/health";
  },
});

// Helmet security headers with development-friendly CSP
export const securityHeaders = helmet({
  contentSecurityPolicy: config.isDevelopment ? false : {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "https:"],
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
      connectSrc: ["'self'", "ws:", "wss:"],
    },
  },
  crossOriginEmbedderPolicy: config.isProduction,
});

// CORS configuration
export const corsMiddleware = cors({
  origin: config.cors.origins,
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: [
    "Origin",
    "X-Requested-With", 
    "Content-Type",
    "Accept",
    "Authorization",
    "X-Government-ID",
  ],
});

// Input sanitization
export const sanitizeInput = (req: Request, res: Response, next: NextFunction) => {
  // Remove potentially dangerous characters from strings
  const sanitizeString = (str: string): string => {
    return str
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') // Remove script tags
      .replace(/javascript:/gi, '') // Remove javascript: protocols
      .replace(/on\w+\s*=/gi, '') // Remove event handlers
      .trim();
  };

  const sanitizeObject = (obj: any): any => {
    if (typeof obj === 'string') {
      return sanitizeString(obj);
    }
    if (Array.isArray(obj)) {
      return obj.map(sanitizeObject);
    }
    if (obj && typeof obj === 'object') {
      const sanitized: any = {};
      for (const key in obj) {
        if (obj.hasOwnProperty(key)) {
          sanitized[key] = sanitizeObject(obj[key]);
        }
      }
      return sanitized;
    }
    return obj;
  };

  if (req.body) {
    req.body = sanitizeObject(req.body);
  }
  if (req.query) {
    req.query = sanitizeObject(req.query);
  }
  if (req.params) {
    req.params = sanitizeObject(req.params);
  }

  next();
};

// Request validation schemas
export const validateRequest = (schema: z.ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          error: "Invalid request data",
          details: error.errors.map(err => ({
            field: err.path.join('.'),
            message: err.message,
          })),
          governmentId: config.federal.governmentId,
        });
      }
      return res.status(400).json({
        error: "Invalid request format",
        governmentId: config.federal.governmentId,
      });
    }
  };
};

// Parameter validation
export const validateParams = (schema: z.ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      req.params = schema.parse(req.params);
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          error: "Invalid URL parameters",
          details: error.errors.map(err => ({
            field: err.path.join('.'),
            message: err.message,
          })),
          governmentId: config.federal.governmentId,
        });
      }
      return res.status(400).json({
        error: "Invalid URL format",
        governmentId: config.federal.governmentId,
      });
    }
  };
};

// Query validation
export const validateQuery = (schema: z.ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      req.query = schema.parse(req.query);
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          error: "Invalid query parameters",
          details: error.errors.map(err => ({
            field: err.path.join('.'),
            message: err.message,
          })),
          governmentId: config.federal.governmentId,
        });
      }
      return res.status(400).json({
        error: "Invalid query format",
        governmentId: config.federal.governmentId,
      });
    }
  };
};

// Error response formatter
export const formatErrorResponse = (message: string, statusCode: number = 500, details?: any) => {
  const response: any = {
    error: message,
    timestamp: new Date().toISOString(),
    governmentId: config.federal.governmentId,
  };

  if (details && config.isDevelopment) {
    response.details = details;
  }

  return response;
};

// Health check endpoint
export const healthCheck = (req: Request, res: Response) => {
  res.json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    version: config.api.version,
    environment: config.isDevelopment ? "development" : "production",
    governmentId: config.federal.governmentId,
  });
};
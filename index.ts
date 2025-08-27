import express, { type Request, Response, NextFunction } from "express";
import path from "path";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import { config } from "./config";
import {
  createRateLimit,
  securityHeaders,
  corsMiddleware,
  sanitizeInput,
  healthCheck,
  formatErrorResponse
} from "./middleware/security";

const app = express();

// Trust proxy for rate limiting behind reverse proxy
app.set('trust proxy', 1);

// Security middleware
app.use(securityHeaders);
app.use(corsMiddleware);
app.use(createRateLimit());

// Request parsing with size limits
app.use(express.json({
  limit: config.maxRequestSize,
  strict: true
}));
app.use(express.urlencoded({
  extended: true,
  limit: config.maxRequestSize
}));

// Input sanitization
app.use(sanitizeInput);

// Health check endpoint
app.get("/health", healthCheck);

// Request logging middleware (only if enabled)
if (config.logging.enableRequestLogging) {
  app.use((req, res, next) => {
    const start = Date.now();
    const path = req.path;
    let capturedJsonResponse: Record<string, any> | undefined = undefined;

    const originalResJson = res.json;
    res.json = function (bodyJson, ...args) {
      capturedJsonResponse = bodyJson;
      return originalResJson.apply(res, [bodyJson, ...args]);
    };

    res.on("finish", () => {
      const duration = Date.now() - start;
      if (path.startsWith("/api")) {
        let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
        if (capturedJsonResponse && config.isDevelopment) {
          const responseStr = JSON.stringify(capturedJsonResponse);
          logLine += ` :: ${responseStr.length > 100 ? responseStr.slice(0, 97) + "..." : responseStr}`;
        }

        if (logLine.length > 150) {
          logLine = logLine.slice(0, 147) + "…";
        }

        log(logLine);
      }
    });

    next();
  });
}

(async () => {
  const server = await registerRoutes(app);

  // Global error handler
  app.use((err: any, req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    let message = "Internal Server Error";

    // Don't expose internal errors in production
    if (config.isDevelopment || status < 500) {
      message = err.message || message;
    }

    const errorResponse = formatErrorResponse(message, status, config.isDevelopment ? err.stack : undefined);

    // Log error for monitoring
    log(`ERROR: ${req.method} ${req.path} - ${status} - ${err.message}`);

    res.status(status).json(errorResponse);
  });

  // 404 handler for API routes
  app.use("/api/*", (req, res) => {
    res.status(404).json(formatErrorResponse("API endpoint not found", 404));
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (config.isDevelopment) {
    await setupVite(app, server);
  } else {
    // Serve static files in production
    app.use(express.static("dist/client"));
    app.get("*", (req, res) => {
      res.sendFile(path.join(process.cwd(), "dist/client/index.html"));
    });
  }

  // ALWAYS serve the app on the port specified in the environment variable PORT
  // Other ports are firewalled. Default to 5000 if not specified.
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = process.env.PORT || config.port;
  server.listen(port, "0.0.0.0", async () => {
    log(
      `🚀 Pakistan Investment Portal serving on port ${port}`,
      "express",
    );
    log(
      `🔒 Security: Rate limiting, CORS, and input sanitization enabled`,
      "express",
    );
    log(`🏛️  Federal ID: ${config.federal.governmentId}`, "express");
    log(`📊 Environment: ${config.isDevelopment ? "Development" : "Production"}`, "express");
    
    // Initialize database with sample data
    if (config.databaseUrl) {
      try {
        const { storage } = await import("./storage");
        await storage.initializeWithSampleData();
        log(`🗄️  Database: Neon PostgreSQL Connected & Initialized`, "express");
      } catch (error) {
        log(`❌ Database initialization failed: ${error}`, "express");
        log(`🗄️  Database: Neon PostgreSQL Connected (no sample data)`, "express");
      }
    } else {
      log(`🗄️  Database: No database configured`, "express");
    }
  });
})();
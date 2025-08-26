import { config } from "../config";
import { neon } from "@neondatabase/serverless";

/**
 * Database connection utilities with security best practices
 * This file provides a centralized way to manage database connections
 * with proper error handling and security measures
 */

export interface DatabaseConfig {
  url?: string;
  maxConnections: number;
  connectionTimeout: number;
  queryTimeout: number;
  ssl: boolean;
  retryAttempts: number;
}

export const getDatabaseConfig = (): DatabaseConfig => {
  return {
    url: config.databaseUrl,
    maxConnections: config.isProduction ? 20 : 5,
    connectionTimeout: 30000,
    queryTimeout: 15000,
    ssl: config.isProduction,
    retryAttempts: 3,
  };
};

/**
 * Sanitizes SQL queries to prevent injection attacks
 * This is a basic implementation - in production, use parameterized queries
 */
export const sanitizeSqlInput = (input: string): string => {
  return input
    .replace(/'/g, "''")  // Escape single quotes
    .replace(/;/g, "")    // Remove semicolons
    .replace(/--/g, "")   // Remove SQL comments
    .replace(/\/\*/g, "") // Remove multi-line comment start
    .replace(/\*\//g, "") // Remove multi-line comment end
    .trim();
};

/**
 * Validates database table names to prevent injection
 */
export const isValidTableName = (tableName: string): boolean => {
  const validPattern = /^[a-zA-Z_][a-zA-Z0-9_]*$/;
  return validPattern.test(tableName) && tableName.length <= 63;
};

/**
 * Creates a secure database connection string
 */
export const createSecureConnectionString = (baseUrl: string): string => {
  if (!baseUrl) {
    throw new Error("Database URL is required");
  }

  // Add SSL and security parameters for production
  if (config.isProduction) {
    const url = new URL(baseUrl);
    url.searchParams.set('sslmode', 'require');
    url.searchParams.set('connect_timeout', '30');
    url.searchParams.set('application_name', config.federal.governmentId);
    return url.toString();
  }

  return baseUrl;
};

/**
 * Get Neon database connection
 */
export const getNeonDb = () => {
  if (!config.databaseUrl) {
    throw new Error("DATABASE_URL is required for Neon connection");
  }
  return neon(config.databaseUrl);
};

/**
 * Database health check utility
 */
export const checkDatabaseHealth = async (): Promise<{
  status: 'healthy' | 'unhealthy';
  latency?: number;
  error?: string;
}> => {
  const start = Date.now();
  
  try {
    if (!config.databaseUrl) {
      return {
        status: 'unhealthy',
        error: 'Database URL not configured'
      };
    }

    const sql = getNeonDb();
    await sql`SELECT 1`;
    
    const latency = Date.now() - start;
    return {
      status: 'healthy',
      latency
    };
  } catch (error) {
    return {
      status: 'unhealthy',
      error: error instanceof Error ? error.message : 'Unknown database error'
    };
  }
};

/**
 * Creates a backup strategy configuration
 */
export const getBackupConfig = () => {
  return {
    enabled: config.isProduction,
    schedule: '0 2 * * *', // Daily at 2 AM
    retention: 30, // Keep backups for 30 days
    encryption: true,
    location: 'secure-government-storage',
  };
};
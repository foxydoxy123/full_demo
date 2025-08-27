import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import ws from "ws";
import * as schema from "../shared/schema";

// Configure Neon for serverless environment
neonConfig.webSocketConstructor = ws;

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

// Configure connection with proper SSL settings for Neon
const connectionString = process.env.DATABASE_URL;
export const pool = new Pool({ 
  connectionString,
  ssl: {
    rejectUnauthorized: false // Allow self-signed certificates in development
  }
});

export const db = drizzle({ client: pool, schema });

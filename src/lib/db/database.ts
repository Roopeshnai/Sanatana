import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { DATABASE_URL } from '$env/static/private';
import * as schema from './schema';

// Create the connection
const connectionString = DATABASE_URL;
const client = postgres(connectionString);
export const db = drizzle(client, { schema });

// Export all tables for easy importing
export * from './schema';

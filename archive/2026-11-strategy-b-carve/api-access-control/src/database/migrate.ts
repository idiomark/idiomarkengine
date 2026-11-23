/**
 * Database Migration Script
 * Run with: tsx src/database/migrate.ts
 */

import { pg } from '@fastify/postgres';
import postgres from 'pg';
import { runMigration, rollbackMigration } from './schema.js';

const { Pool } = postgres;

const connectionString = process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/pcp_access_control';

const pool = new Pool({
  connectionString,
});

async function main() {
  const args = process.argv.slice(2);
  const command = args[0] || 'up';

  try {
    if (command === 'down' || command === 'rollback') {
      console.log('Rolling back database schema...');
      await rollbackMigration(pool);
    } else {
      console.log('Running database migration...');
      await runMigration(pool);
    }
  } finally {
    await pool.end();
  }
}

main().catch(console.error);

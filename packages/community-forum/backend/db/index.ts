import { drizzle } from 'drizzle-orm/postgres-js'
import * as postgres from 'postgres'

const connectionString = process.env.DATABASE_URL || 'postgresql://localhost:5432/pcp_forum'

const client = postgres(connectionString)
export const db = drizzle(client)

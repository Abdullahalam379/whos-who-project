import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

const client = createClient({ url: process.env.TURSO_DATABASE_URL || "file:local.db", authToken: process.env.TURSO_AUTH_TOKEN });
export const db = drizzle(client, { schema });
let setup: Promise<void> | undefined;
export function ensureAuthTables() {
  if (process.env.NODE_ENV === "production" && !process.env.TURSO_DATABASE_URL) throw new Error("TURSO_DATABASE_URL must be configured for persistent production auth data.");
  setup ??= (async () => {
    const ddl = [
      `CREATE TABLE IF NOT EXISTS user (id TEXT PRIMARY KEY,name TEXT NOT NULL,email TEXT NOT NULL UNIQUE,emailVerified INTEGER NOT NULL DEFAULT 0,image TEXT,role TEXT NOT NULL DEFAULT 'member',createdAt INTEGER NOT NULL,updatedAt INTEGER NOT NULL)`,
      `CREATE TABLE IF NOT EXISTS session (id TEXT PRIMARY KEY,expiresAt INTEGER NOT NULL,token TEXT NOT NULL UNIQUE,createdAt INTEGER NOT NULL,updatedAt INTEGER NOT NULL,ipAddress TEXT,userAgent TEXT,userId TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE)`,
      `CREATE TABLE IF NOT EXISTS account (id TEXT PRIMARY KEY,accountId TEXT NOT NULL,providerId TEXT NOT NULL,userId TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE,accessToken TEXT,refreshToken TEXT,idToken TEXT,accessTokenExpiresAt INTEGER,refreshTokenExpiresAt INTEGER,scope TEXT,password TEXT,createdAt INTEGER NOT NULL,updatedAt INTEGER NOT NULL)`,
      `CREATE TABLE IF NOT EXISTS verification (id TEXT PRIMARY KEY,identifier TEXT NOT NULL,value TEXT NOT NULL,expiresAt INTEGER NOT NULL,createdAt INTEGER,updatedAt INTEGER)`,
      `CREATE TABLE IF NOT EXISTS member_introduction (userId TEXT PRIMARY KEY REFERENCES user(id) ON DELETE CASCADE,fullName TEXT NOT NULL,designation TEXT NOT NULL,organization TEXT NOT NULL,profession TEXT NOT NULL,city TEXT NOT NULL,contact TEXT,description TEXT NOT NULL,completedAt INTEGER NOT NULL,updatedAt INTEGER NOT NULL)`,
    ];
    for (const stmt of ddl) await client.execute(stmt);
  })();
  return setup;
}

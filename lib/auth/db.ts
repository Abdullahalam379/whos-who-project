import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

export const client = createClient({ url: process.env.TURSO_DATABASE_URL || "file:local.db", authToken: process.env.TURSO_AUTH_TOKEN });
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
      `CREATE TABLE IF NOT EXISTS portfolio_item (id TEXT PRIMARY KEY,userId TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE,kind TEXT NOT NULL,title TEXT NOT NULL,organization TEXT,period TEXT,description TEXT NOT NULL,sortOrder INTEGER NOT NULL DEFAULT 0,createdAt INTEGER NOT NULL,updatedAt INTEGER NOT NULL)`,
      `CREATE TABLE IF NOT EXISTS application (id TEXT PRIMARY KEY,userId TEXT NOT NULL UNIQUE REFERENCES user(id) ON DELETE CASCADE,status TEXT NOT NULL DEFAULT 'draft',submittedAt INTEGER,updatedAt INTEGER NOT NULL,decisionNote TEXT)`,
      `CREATE TABLE IF NOT EXISTS application_event (id TEXT PRIMARY KEY,applicationId TEXT NOT NULL REFERENCES application(id) ON DELETE CASCADE,actorId TEXT NOT NULL REFERENCES user(id),kind TEXT NOT NULL,note TEXT,createdAt INTEGER NOT NULL)`,
      `CREATE TABLE IF NOT EXISTS workspace_message (id TEXT PRIMARY KEY,applicationId TEXT NOT NULL REFERENCES application(id) ON DELETE CASCADE,senderId TEXT NOT NULL REFERENCES user(id),recipientId TEXT NOT NULL REFERENCES user(id),body TEXT NOT NULL,kind TEXT NOT NULL DEFAULT 'message',createdAt INTEGER NOT NULL,readAt INTEGER)`,
      `CREATE TABLE IF NOT EXISTS private_file (id TEXT PRIMARY KEY,userId TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE,applicationId TEXT REFERENCES application(id) ON DELETE CASCADE,name TEXT NOT NULL,mimeType TEXT NOT NULL,byteSize INTEGER NOT NULL,data BLOB NOT NULL,createdAt INTEGER NOT NULL,purpose TEXT NOT NULL DEFAULT 'evidence',uploadedBy TEXT REFERENCES user(id))`,
      `CREATE TABLE IF NOT EXISTS public_profile (id TEXT PRIMARY KEY,userId TEXT NOT NULL UNIQUE REFERENCES user(id) ON DELETE CASCADE,slug TEXT NOT NULL UNIQUE,payload TEXT NOT NULL,publishedPayload TEXT,publicationStatus TEXT NOT NULL DEFAULT 'draft',status TEXT NOT NULL DEFAULT 'draft',publishedAt INTEGER,updatedAt INTEGER NOT NULL)`,
      `CREATE TABLE IF NOT EXISTS profession_category (id TEXT PRIMARY KEY,name TEXT NOT NULL UNIQUE,slug TEXT NOT NULL UNIQUE,description TEXT NOT NULL,active INTEGER NOT NULL DEFAULT 1,updatedAt INTEGER NOT NULL)`,
      `CREATE TABLE IF NOT EXISTS editorial_story (id TEXT PRIMARY KEY,slug TEXT NOT NULL UNIQUE,title TEXT NOT NULL,category TEXT NOT NULL,summary TEXT NOT NULL,body TEXT NOT NULL,author TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'draft',updatedAt INTEGER NOT NULL,publishedAt INTEGER,coverFileId TEXT,relatedPersonSlug TEXT)`,
    ];
    for (const stmt of ddl) await client.execute(stmt);
    const columns = await client.execute("PRAGMA table_info(public_profile)");
    const names = columns.rows.map(row => String(row.name));
    if (!names.includes("publishedPayload")) await client.execute("ALTER TABLE public_profile ADD COLUMN publishedPayload TEXT");
    if (!names.includes("publicationStatus")) await client.execute("ALTER TABLE public_profile ADD COLUMN publicationStatus TEXT NOT NULL DEFAULT 'draft'");
    if (!names.includes("publishedPayload")) await client.execute("UPDATE public_profile SET publishedPayload=payload,publicationStatus=CASE WHEN status='published' THEN 'published' ELSE 'draft' END");
    const fileColumns = await client.execute("PRAGMA table_info(private_file)");
    const fileNames = fileColumns.rows.map(row => String(row.name));
    if (!fileNames.includes("purpose")) await client.execute("ALTER TABLE private_file ADD COLUMN purpose TEXT NOT NULL DEFAULT 'evidence'");
    if (!fileNames.includes("uploadedBy")) await client.execute("ALTER TABLE private_file ADD COLUMN uploadedBy TEXT REFERENCES user(id)");
    const storyColumns = await client.execute("PRAGMA table_info(editorial_story)");
    const storyNames = storyColumns.rows.map(row => String(row.name));
    if (!storyNames.includes("coverFileId")) await client.execute("ALTER TABLE editorial_story ADD COLUMN coverFileId TEXT");
    if (!storyNames.includes("relatedPersonSlug")) await client.execute("ALTER TABLE editorial_story ADD COLUMN relatedPersonSlug TEXT");
  })();
  return setup;
}

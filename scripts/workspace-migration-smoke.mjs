import assert from "node:assert/strict";
import { createClient } from "@libsql/client";

const url = process.env.WORKSPACE_MIGRATION_DB;
if (!url?.startsWith("file:")) throw new Error("Migration smoke test requires a disposable file: SQLite database.");
const mode = process.argv[2];
const client = createClient({ url });

if (mode === "prepare") {
  await client.executeMultiple(`
    PRAGMA foreign_keys=OFF;
    CREATE TABLE user (id TEXT PRIMARY KEY,name TEXT NOT NULL,email TEXT NOT NULL UNIQUE,emailVerified INTEGER NOT NULL DEFAULT 0,image TEXT,role TEXT NOT NULL DEFAULT 'member',createdAt INTEGER NOT NULL,updatedAt INTEGER NOT NULL);
    CREATE TABLE private_file (id TEXT PRIMARY KEY,userId TEXT NOT NULL,name TEXT NOT NULL,mimeType TEXT NOT NULL,byteSize INTEGER NOT NULL,data BLOB NOT NULL,createdAt INTEGER NOT NULL);
    CREATE TABLE public_profile (id TEXT PRIMARY KEY,userId TEXT NOT NULL UNIQUE,slug TEXT NOT NULL UNIQUE,payload TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'draft',publishedAt INTEGER,updatedAt INTEGER NOT NULL);
    CREATE TABLE editorial_story (id TEXT PRIMARY KEY,slug TEXT NOT NULL UNIQUE,title TEXT NOT NULL,category TEXT NOT NULL,summary TEXT NOT NULL,body TEXT NOT NULL,author TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'draft',updatedAt INTEGER NOT NULL,publishedAt INTEGER);
    INSERT INTO user VALUES ('qa-user','Fictional QA Record','qa@example.test',1,NULL,'member',1,1);
    INSERT INTO private_file VALUES ('qa-file','qa-user','evidence.pdf','application/pdf',3,X'313233',1);
    INSERT INTO public_profile VALUES ('qa-profile','qa-user','fictional-qa','{"preservationMarker":"keep"}','published',1,1);
    INSERT INTO editorial_story VALUES ('qa-story','fictional-story','Fictional QA story','Demo','Fictional test data','Fictional test data','QA','published',1,1);
  `);
  console.log("Prepared an isolated legacy SQLite schema with sentinel records.");
} else if (mode === "verify") {
  const [fileCols, profileCols, storyCols] = await Promise.all([
    client.execute("PRAGMA table_info(private_file)"),
    client.execute("PRAGMA table_info(public_profile)"),
    client.execute("PRAGMA table_info(editorial_story)"),
  ]);
  const names = (result) => result.rows.map((row) => String(row.name));
  for (const col of ["purpose", "uploadedBy"]) assert.ok(names(fileCols).includes(col), `private_file.${col} missing`);
  for (const col of ["publishedPayload", "publicationStatus"]) assert.ok(names(profileCols).includes(col), `public_profile.${col} missing`);
  for (const col of ["coverFileId", "relatedPersonSlug"]) assert.ok(names(storyCols).includes(col), `editorial_story.${col} missing`);
  const [file, profile, story] = await Promise.all([
    client.execute("SELECT name,byteSize,hex(data) AS data,purpose FROM private_file WHERE id='qa-file'"),
    client.execute("SELECT payload,publishedPayload,publicationStatus,status FROM public_profile WHERE id='qa-profile'"),
    client.execute("SELECT title,status,coverFileId,relatedPersonSlug FROM editorial_story WHERE id='qa-story'"),
  ]);
  assert.equal(file.rows[0]?.name, "evidence.pdf"); assert.equal(Number(file.rows[0]?.byteSize), 3); assert.equal(file.rows[0]?.data, "313233"); assert.equal(file.rows[0]?.purpose, "evidence");
  assert.equal(profile.rows[0]?.payload, '{"preservationMarker":"keep"}'); assert.equal(profile.rows[0]?.publishedPayload, '{"preservationMarker":"keep"}'); assert.equal(profile.rows[0]?.publicationStatus, "published");
  assert.equal(story.rows[0]?.title, "Fictional QA story"); assert.equal(story.rows[0]?.status, "published");
  console.log("PASS: runtime initialization applied additive columns, preserved legacy BLOB/content records, and backfilled the already-published biography state.");
} else {
  throw new Error("Usage: workspace-migration-smoke.mjs prepare|verify");
}

await client.close();

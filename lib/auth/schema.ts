import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const user = sqliteTable("user", {
  id: text("id").primaryKey(), name: text("name").notNull(), email: text("email").notNull().unique(),
  emailVerified: integer("emailVerified", { mode: "boolean" }).notNull().default(false), image: text("image"),
  role: text("role").notNull().default("member"), createdAt: integer("createdAt", { mode: "timestamp_ms" }).notNull(), updatedAt: integer("updatedAt", { mode: "timestamp_ms" }).notNull(),
});
export const session = sqliteTable("session", {
  id: text("id").primaryKey(), expiresAt: integer("expiresAt", { mode: "timestamp_ms" }).notNull(), token: text("token").notNull().unique(), createdAt: integer("createdAt", { mode: "timestamp_ms" }).notNull(), updatedAt: integer("updatedAt", { mode: "timestamp_ms" }).notNull(), ipAddress: text("ipAddress"), userAgent: text("userAgent"), userId: text("userId").notNull().references(() => user.id, { onDelete: "cascade" }),
});
export const account = sqliteTable("account", {
  id: text("id").primaryKey(), accountId: text("accountId").notNull(), providerId: text("providerId").notNull(), userId: text("userId").notNull().references(() => user.id, { onDelete: "cascade" }), accessToken: text("accessToken"), refreshToken: text("refreshToken"), idToken: text("idToken"), accessTokenExpiresAt: integer("accessTokenExpiresAt", { mode: "timestamp_ms" }), refreshTokenExpiresAt: integer("refreshTokenExpiresAt", { mode: "timestamp_ms" }), scope: text("scope"), password: text("password"), createdAt: integer("createdAt", { mode: "timestamp_ms" }).notNull(), updatedAt: integer("updatedAt", { mode: "timestamp_ms" }).notNull(),
});
export const verification = sqliteTable("verification", { id: text("id").primaryKey(), identifier: text("identifier").notNull(), value: text("value").notNull(), expiresAt: integer("expiresAt", { mode: "timestamp_ms" }).notNull(), createdAt: integer("createdAt", { mode: "timestamp_ms" }), updatedAt: integer("updatedAt", { mode: "timestamp_ms" }) });
export const introduction = sqliteTable("member_introduction", {
  userId: text("userId").primaryKey().references(() => user.id, { onDelete: "cascade" }), fullName: text("fullName").notNull(), designation: text("designation").notNull(), organization: text("organization").notNull(), profession: text("profession").notNull(), city: text("city").notNull(), contact: text("contact"), description: text("description").notNull(), completedAt: integer("completedAt", { mode: "timestamp_ms" }).notNull(), updatedAt: integer("updatedAt", { mode: "timestamp_ms" }).notNull(),
});

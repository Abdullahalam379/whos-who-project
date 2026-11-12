import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { auth } from "./index";
import { db, ensureAuthTables } from "./db";
import { introduction, user } from "./schema";
import { eq } from "drizzle-orm";

export async function getCurrentUser() {
  await connection();
  await ensureAuthTables();
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user ?? null;
}
export async function requireMember() {
  const member = await getCurrentUser();
  if (!member) redirect("/login?next=%2Fdashboard");
  if ((member as typeof member & { role?: string }).role === "admin") redirect("/admin");
  return member;
}
export async function requireAdmin() {
  const member = await getCurrentUser();
  if (!member) redirect("/admin/login");
  if ((member as typeof member & { role?: string }).role !== "admin") redirect("/dashboard");
  return member;
}
export async function getIntroduction(userId: string) {
  await ensureAuthTables();
  const [record] = await db.select().from(introduction).where(eq(introduction.userId, userId)).limit(1);
  return record;
}
export async function getUserById(userId: string) {
  await ensureAuthTables();
  const [record] = await db.select().from(user).where(eq(user.id, userId)).limit(1);
  return record;
}

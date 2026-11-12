import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db, ensureAuthTables } from "@/lib/auth/db";
import { user } from "@/lib/auth/schema";

export async function POST(request: Request) {
  await ensureAuthTables();
  const configuredEmail = process.env.INITIAL_ADMIN_EMAIL?.toLowerCase();
  if (!configuredEmail) return NextResponse.json({ error: "INITIAL_ADMIN_EMAIL is not configured." }, { status: 503 });
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user || session.user.email.toLowerCase() !== configuredEmail || !session.user.emailVerified) return NextResponse.json({ error: "Sign in with the verified initial Admin email first." }, { status: 403 });
  const admins = await db.select({ id: user.id }).from(user).where(eq(user.role, "admin")).limit(1);
  if (admins.length) return NextResponse.json({ error: "An Admin account has already been bootstrapped." }, { status: 409 });
  await db.update(user).set({ role: "admin", updatedAt: new Date() }).where(and(eq(user.id, session.user.id), eq(user.email, configuredEmail)));
  return NextResponse.json({ ok: true });
}

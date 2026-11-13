import { auth } from "@/lib/auth";
import { ensureAuthTables } from "@/lib/auth/db";

export async function signedInUser(request: Request) {
  await ensureAuthTables();
  return auth.api.getSession({ headers: request.headers });
}

export async function adminSession(request: Request) {
  const session = await signedInUser(request);
  return session?.user && (session.user as typeof session.user & { role?: string }).role === "admin" ? session : null;
}

export async function memberSession(request: Request) {
  const session = await signedInUser(request);
  return session?.user && (session.user as typeof session.user & { role?: string }).role !== "admin" ? session : null;
}

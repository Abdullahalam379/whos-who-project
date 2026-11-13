import { NextResponse } from "next/server";
import { client, ensureAuthTables } from "@/lib/auth/db";
import { adminSession } from "@/lib/workspace/security";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  await ensureAuthTables();
  const session = await adminSession(request);
  if (!session?.user) return NextResponse.json({ error: "Administrator access is required." }, { status: 403 });
  const { id } = await params;
  const result = await client.execute({ sql: "SELECT name,mimeType,data FROM private_file WHERE id=? AND purpose IN ('profile_portrait','story_cover','evidence') AND mimeType LIKE 'image/%'", args: [id] });
  const file = result.rows[0];
  if (!file) return NextResponse.json({ error: "Editorial image not found." }, { status: 404 });
  const bytes = file.data instanceof Uint8Array ? file.data : new Uint8Array(file.data as ArrayBuffer);
  const body = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(body).set(bytes);
  return new Response(body, { headers: { "Content-Type": String(file.mimeType), "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(String(file.name))}`, "X-Content-Type-Options": "nosniff", "Cache-Control": "private, no-store" } });
}

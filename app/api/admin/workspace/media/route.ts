import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { client, ensureAuthTables } from "@/lib/auth/db";
import { adminSession } from "@/lib/workspace/security";

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

function detectImage(bytes: Uint8Array) {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes.length >= 8 && bytes[0] === 0x89 && new TextDecoder().decode(bytes.slice(1, 4)) === "PNG") return "image/png";
  if (bytes.length >= 12 && new TextDecoder().decode(bytes.slice(0, 4)) === "RIFF" && new TextDecoder().decode(bytes.slice(8, 12)) === "WEBP") return "image/webp";
  return null;
}

export async function POST(request: Request) {
  await ensureAuthTables();
  const session = await adminSession(request);
  if (!session?.user) return NextResponse.json({ error: "Administrator access is required." }, { status: 403 });

  let form: FormData;
  try { form = await request.formData(); } catch { return NextResponse.json({ error: "Choose a valid image file." }, { status: 400 }); }
  const purpose = form.get("purpose");
  const file = form.get("file");
  if (purpose !== "profile-portrait" && purpose !== "story-cover") return NextResponse.json({ error: "Choose a profile portrait or story cover purpose." }, { status: 400 });
  if (!(file instanceof File) || !file.size || file.size > MAX_IMAGE_BYTES) return NextResponse.json({ error: "Choose an image smaller than 4 MB." }, { status: 400 });
  const bytes = new Uint8Array(await file.arrayBuffer());
  const mimeType = detectImage(bytes);
  if (!mimeType) return NextResponse.json({ error: "Upload a JPEG, PNG, or WebP image." }, { status: 415 });

  let userId = session.user.id;
  let applicationId: string | null = null;
  if (purpose === "profile-portrait") {
    const targetUserId = form.get("userId");
    if (typeof targetUserId !== "string" || !targetUserId) return NextResponse.json({ error: "Select a professional first." }, { status: 400 });
    const target = await client.execute({ sql: "SELECT u.id,a.id AS applicationId,a.status FROM user u JOIN application a ON a.userId=u.id WHERE u.id=? AND u.role='member'", args: [targetUserId] });
    if (!target.rows[0]) return NextResponse.json({ error: "Professional not found." }, { status: 404 });
    if (String(target.rows[0].status) !== "approved") return NextResponse.json({ error: "A portrait can be prepared after the application is approved." }, { status: 409 });
    userId = String(target.rows[0].id);
    applicationId = String(target.rows[0].applicationId);
  }

  const id = randomUUID();
  const name = file.name.replace(/[\\/\r\n\0]/g, "_").slice(0, 180) || "editorial-image";
  const filePurpose = purpose === "profile-portrait" ? "profile_portrait" : "story_cover";
  await client.execute({
    sql: "INSERT INTO private_file (id,userId,applicationId,name,mimeType,byteSize,data,createdAt,purpose,uploadedBy) VALUES (?,?,?,?,?,?,?,?,?,?)",
    args: [id, userId, applicationId, name, mimeType, bytes.byteLength, bytes, Date.now(), filePurpose, session.user.id],
  });
  return NextResponse.json({ ok: true, id, name, mimeType, byteSize: bytes.byteLength, purpose: filePurpose });
}

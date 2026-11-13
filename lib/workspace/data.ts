import "server-only";
import { client, ensureAuthTables } from "@/lib/auth/db";
import { connection } from "next/server";

export async function workspaceQuery<T extends Record<string, unknown> = Record<string, unknown>>(query: string, args: (string | number | Uint8Array | null)[] = []) {
  await connection();
  await ensureAuthTables();
  const result = await client.execute({ sql: query, args });
  // libSQL returns Row instances; copy selected scalar columns into plain objects
  // before passing records from Server Components to interactive Client Components.
  return result.rows.map((row) => Object.fromEntries(Object.keys(row).map((key) => [key, row[key]]))) as T[];
}

export async function getMemberWorkspace(userId: string) {
  await connection();
  const [application] = await workspaceQuery<{ id:string;status:string;submittedAt:number|null;updatedAt:number;decisionNote:string|null }>("SELECT id,status,submittedAt,updatedAt,decisionNote FROM application WHERE userId=?", [userId]);
  const [publicProfile] = await workspaceQuery<{ slug:string; publicationStatus:string }>("SELECT slug,publicationStatus FROM public_profile WHERE userId=?", [userId]);
  const [portfolio] = await workspaceQuery<{count:number}>("SELECT COUNT(*) as count FROM portfolio_item WHERE userId=?", [userId]);
  const items = await workspaceQuery<{id:string;kind:string;title:string;organization:string|null;period:string|null;description:string}>("SELECT id,kind,title,organization,period,description FROM portfolio_item WHERE userId=? ORDER BY kind,sortOrder,createdAt", [userId]);
  const files = await workspaceQuery<{id:string;name:string;mimeType:string;byteSize:number;createdAt:number}>("SELECT id,name,mimeType,byteSize,createdAt FROM private_file WHERE userId=? AND purpose='evidence' ORDER BY createdAt DESC", [userId]);
  const events = application ? await workspaceQuery("SELECT e.id,e.kind,e.note,e.createdAt,u.name as actorName FROM application_event e JOIN user u ON u.id=e.actorId WHERE e.applicationId=? ORDER BY e.createdAt DESC", [application.id]) : [];
  const messages = application ? await workspaceQuery("SELECT m.id,m.body,m.kind,m.createdAt,m.senderId,m.recipientId,u.name as senderName FROM workspace_message m JOIN user u ON u.id=m.senderId WHERE m.applicationId=? ORDER BY m.createdAt", [application.id]) : [];
  return { application: application ?? null, publicProfile: publicProfile ?? null, portfolioCount: Number(portfolio?.count ?? 0), items, files, events, messages };
}

export async function getAdminOverview() {
  await connection();
  const [members] = await workspaceQuery<{count:number}>("SELECT COUNT(*) as count FROM user WHERE role='member'");
  const [newMembers] = await workspaceQuery<{count:number}>("SELECT COUNT(*) as count FROM user WHERE role='member' AND createdAt >= ?", [Date.now() - 7 * 86400000]);
  const applications = await workspaceQuery("SELECT a.id,a.status,a.submittedAt,a.updatedAt,u.name,u.email,i.profession,i.organization,i.city FROM application a JOIN user u ON u.id=a.userId LEFT JOIN member_introduction i ON i.userId=u.id WHERE a.status IN ('submitted','in_review','needs_information') ORDER BY a.updatedAt DESC LIMIT 8");
  const registrations = await workspaceQuery("SELECT u.id,u.name,u.email,u.createdAt,i.profession,i.organization,i.city,a.status as applicationStatus FROM user u LEFT JOIN member_introduction i ON i.userId=u.id LEFT JOIN application a ON a.userId=u.id WHERE u.role='member' ORDER BY u.createdAt DESC LIMIT 8");
  const [pending] = await workspaceQuery<{count:number}>("SELECT COUNT(*) as count FROM application WHERE status IN ('submitted','in_review','needs_information')");
  const [profiles] = await workspaceQuery<{count:number}>("SELECT COUNT(*) as count FROM public_profile WHERE publicationStatus='published'");
  const [unread] = await workspaceQuery<{count:number}>("SELECT COUNT(*) as count FROM workspace_message WHERE recipientId IN (SELECT id FROM user WHERE role='admin') AND readAt IS NULL");
  return { memberCount:Number(members?.count??0), newMemberCount:Number(newMembers?.count??0), pendingCount:Number(pending?.count??0), publishedCount:Number(profiles?.count??0), unreadCount:Number(unread?.count??0), applications, registrations };
}

export async function getAdminApplications(status?: string, search?: string) {
  await connection();
  const allowed = ["submitted","in_review","needs_information","approved","declined"];
  const conditions = ["a.status <> 'draft'"];
  const args: string[] = [];
  if (status && allowed.includes(status)) { conditions.push("a.status=?"); args.push(status); }
  if (search?.trim()) { conditions.push("(u.name LIKE ? OR u.email LIKE ? OR i.profession LIKE ? OR i.organization LIKE ? OR i.city LIKE ?)"); const match=`%${search.trim().slice(0,100)}%`; args.push(match,match,match,match,match); }
  const rows = await workspaceQuery(`SELECT a.id,a.status,a.submittedAt,a.updatedAt,u.id as userId,u.name,u.email,i.profession,i.organization,i.city FROM application a JOIN user u ON u.id=a.userId LEFT JOIN member_introduction i ON i.userId=u.id WHERE ${conditions.join(" AND ")} ORDER BY a.updatedAt DESC`, args);
  return rows;
}

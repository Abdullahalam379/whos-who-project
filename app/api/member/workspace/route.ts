import { NextResponse } from "next/server";
import { z } from "zod";
import { randomUUID } from "node:crypto";
import { client } from "@/lib/auth/db";
import { memberSession } from "@/lib/workspace/security";

const itemSchema = z.object({ id:z.string().optional(), kind:z.enum(["career","education","achievement","contribution"]), title:z.string().trim().min(2).max(160), organization:z.string().trim().max(160).optional(), period:z.string().trim().max(80).optional(), description:z.string().trim().min(10).max(1200) });
const messageSchema = z.object({ body:z.string().trim().min(2).max(3000) });
const fail=(message:string,status=400)=>NextResponse.json({error:message},{status});

export async function POST(request:Request) {
  const session=await memberSession(request);
  if(!session?.user)return fail("Sign in with a member account to continue.",401);
  if(!(session.user as typeof session.user & {emailVerified?:boolean}).emailVerified)return fail("Verify your email before continuing.",403);
  let input:unknown;try{input=await request.json()}catch{return fail("Invalid request body.")}
  const actionSchema=z.discriminatedUnion("action",[
    z.object({action:z.literal("save-portfolio"),items:z.array(itemSchema).max(40)}),
    z.object({action:z.literal("submit-application"),confirmation:z.literal(true)}),
    z.object({action:z.literal("respond"),body:messageSchema.shape.body}),
    z.object({action:z.literal("mark-read")}),
  ]);
  const parsed=actionSchema.safeParse(input);if(!parsed.success)return fail("Please check the information and try again.");
  const userId=session.user.id;const now=Date.now();
  if(parsed.data.action==="save-portfolio"){
    const currentApp=await client.execute({sql:"SELECT status FROM application WHERE userId=?",args:[userId]});
    if(currentApp.rows[0]&&String(currentApp.rows[0].status)!=="draft")return fail("Your submitted portfolio is preserved during review. You can still respond to requests in Messages & Requests.",409);
    const rows=parsed.data.items;
    await client.batch([
      {sql:"DELETE FROM portfolio_item WHERE userId=?",args:[userId]},
      ...rows.map((item,index)=>({sql:"INSERT INTO portfolio_item (id,userId,kind,title,organization,period,description,sortOrder,createdAt,updatedAt) VALUES (?,?,?,?,?,?,?,?,?,?)",args:[item.id||randomUUID(),userId,item.kind,item.title,item.organization||null,item.period||null,item.description,index,now,now]})),
      {sql:"INSERT INTO application (id,userId,status,submittedAt,updatedAt,decisionNote) VALUES (?,?,'draft',NULL,?,NULL) ON CONFLICT(userId) DO UPDATE SET updatedAt=excluded.updatedAt WHERE application.status='draft'",args:[randomUUID(),userId,now]},
    ],"write");
    return NextResponse.json({ok:true});
  }
  if(parsed.data.action==="submit-application"){
    const intro=await client.execute({sql:"SELECT userId FROM member_introduction WHERE userId=?",args:[userId]});
    if(!intro.rows.length)return fail("Complete your profile introduction first.",409);
    const app=await client.execute({sql:"SELECT id,status FROM application WHERE userId=?",args:[userId]});
    const existing=app.rows[0];
    if(existing&&["submitted","in_review","needs_information","approved","declined"].includes(String(existing.status)))return fail("This application has already been submitted and cannot be replaced.",409);
    const id=existing?String(existing.id):randomUUID();
    await client.batch([
      {sql:"INSERT INTO application (id,userId,status,submittedAt,updatedAt,decisionNote) VALUES (?,?, 'submitted',?,?,NULL) ON CONFLICT(userId) DO UPDATE SET status='submitted',submittedAt=excluded.submittedAt,updatedAt=excluded.updatedAt",args:[id,userId,now,now]},
      {sql:"INSERT INTO application_event (id,applicationId,actorId,kind,note,createdAt) VALUES (?,?,?,'submitted','Application submitted for review.',?)",args:[randomUUID(),id,userId,now]},
      {sql:"UPDATE private_file SET applicationId=? WHERE userId=? AND applicationId IS NULL",args:[id,userId]},
    ],"write");
    return NextResponse.json({ok:true});
  }
  if(parsed.data.action==="respond"){
    const [appResult,admins]=await Promise.all([
      client.execute({sql:"SELECT id,status FROM application WHERE userId=?",args:[userId]}),
      client.execute("SELECT id FROM user WHERE role='admin' ORDER BY createdAt LIMIT 1"),
    ]);
    const app=appResult.rows[0];const admin=admins.rows[0];
    if(!app||app.status!=="needs_information")return fail("There is no open request for information.",409);
    if(!admin)return fail("An administrator is not available yet.",503);
    const id=String(app.id);const adminId=String(admin.id);
    await client.batch([
      {sql:"INSERT INTO workspace_message (id,applicationId,senderId,recipientId,body,kind,createdAt) VALUES (?,?,?,?,?,'response',?)",args:[randomUUID(),id,userId,adminId,parsed.data.body,now]},
      {sql:"UPDATE application SET status='submitted',updatedAt=? WHERE id=?",args:[now,id]},
      {sql:"INSERT INTO application_event (id,applicationId,actorId,kind,note,createdAt) VALUES (?,?,?,'information_received','Member responded to the request for information.',?)",args:[randomUUID(),id,userId,now]},
    ],"write");
    return NextResponse.json({ok:true});
  }
  return NextResponse.json({ok:true});
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { randomUUID } from "node:crypto";
import { client } from "@/lib/auth/db";
import { adminSession } from "@/lib/workspace/security";
import { sendAuthEmail } from "@/lib/auth/email";
import type { Person } from "@/lib/data/types";

const fail=(message:string,status=400)=>NextResponse.json({error:message},{status});
const slugify=(value:string)=>value.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,90);
export async function POST(request:Request){
 const session=await adminSession(request);if(!session?.user)return fail("Administrator access is required.",403);
 let input:unknown;try{input=await request.json()}catch{return fail("Invalid request body.")}
 const schema=z.discriminatedUnion("action",[
  z.object({action:z.literal("review"),applicationId:z.string().min(1)}),
  z.object({action:z.literal("request-information"),applicationId:z.string().min(1),message:z.string().trim().min(3).max(3000)}),
  z.object({action:z.literal("decision"),applicationId:z.string().min(1),decision:z.enum(["approved","declined"]),note:z.string().trim().max(2000).optional()}),
  z.object({action:z.literal("invite"),userId:z.string().min(1)}),
  z.object({action:z.literal("profile-save"),userId:z.string().min(1),title:z.string().trim().min(2).max(120),summary:z.string().trim().min(20).max(500),biography:z.string().trim().min(80).max(10000),portraitFileId:z.string().nullable().optional(),publish:z.boolean()}),
  z.object({action:z.literal("unpublish-profile"),userId:z.string().min(1)}),
  z.object({action:z.literal("story-save"),id:z.string().optional(),title:z.string().trim().min(2).max(180),category:z.string().trim().min(2).max(80),summary:z.string().trim().min(20).max(500),body:z.string().trim().min(80).max(20000),author:z.string().trim().min(2).max(100),status:z.enum(["draft","published"]),coverFileId:z.string().nullable().optional(),relatedPersonSlug:z.string().trim().max(120).nullable().optional()}),
  z.object({action:z.literal("category-save"),id:z.string().optional(),name:z.string().trim().min(2).max(100),description:z.string().trim().max(400),active:z.boolean().default(true)}),
  z.object({action:z.literal("category-toggle"),id:z.string().min(1),active:z.boolean()}),
 ]);
 const parsed=schema.safeParse(input);if(!parsed.success)return fail("Please check the supplied information.");
 const now=Date.now();const actor=session.user.id;const action=parsed.data.action;
 if(action==="review"||action==="request-information"||action==="decision"){
  const result=await client.execute({sql:"SELECT a.id,a.userId,a.status FROM application a WHERE a.id=?",args:[parsed.data.applicationId]});const app=result.rows[0];if(!app)return fail("Application not found.",404);
  const appId=String(app.id);const userId=String(app.userId);
  if(action==="review"){
   if(!["submitted","needs_information","in_review"].includes(String(app.status)))return fail("This application is not available for review.",409);
   await client.batch([{sql:"UPDATE application SET status='in_review',updatedAt=? WHERE id=?",args:[now,appId]},{sql:"INSERT INTO application_event (id,applicationId,actorId,kind,note,createdAt) VALUES (?,?,?,'review_started','Application opened for editorial review.',?)",args:[randomUUID(),appId,actor,now]}],"write");
  } else if(action==="request-information"){
   if(["approved","declined"].includes(String(app.status)))return fail("A decision has already been recorded.",409);
   await client.batch([
    {sql:"UPDATE application SET status='needs_information',updatedAt=? WHERE id=?",args:[now,appId]},
    {sql:"INSERT INTO workspace_message (id,applicationId,senderId,recipientId,body,kind,createdAt) VALUES (?,?,?,?,?,'request',?)",args:[randomUUID(),appId,actor,userId,parsed.data.message,now]},
    {sql:"INSERT INTO application_event (id,applicationId,actorId,kind,note,createdAt) VALUES (?,?,?,'information_requested',?,?)",args:[randomUUID(),appId,actor,"Additional information requested.",now]},
   ],"write");
  } else {
   if(String(app.status)!=="in_review")return fail("Move the application into review before recording a decision.",409);
   await client.batch([
    {sql:"UPDATE application SET status=?,decisionNote=?,updatedAt=? WHERE id=?",args:[parsed.data.decision,parsed.data.note||null,now,appId]},
    {sql:"INSERT INTO application_event (id,applicationId,actorId,kind,note,createdAt) VALUES (?,?,?,?,?,?)",args:[randomUUID(),appId,actor,parsed.data.decision,parsed.data.note||null,now]},
   ],"write");
  }
  return NextResponse.json({ok:true});
 }
 if(action==="invite"){
  const result=await client.execute({sql:"SELECT u.id,u.email,u.name,a.status AS applicationStatus FROM user u LEFT JOIN application a ON a.userId=u.id WHERE u.id=? AND u.role='member'",args:[parsed.data.userId]});const person=result.rows[0];if(!person)return fail("Member not found.",404);
  if(person.applicationStatus&&person.applicationStatus!=="draft")return fail("This member already has an active or completed application.",409);
  let appResult=await client.execute({sql:"SELECT id FROM application WHERE userId=?",args:[parsed.data.userId]});
  if(!appResult.rows[0]){const appId=randomUUID();await client.execute({sql:"INSERT INTO application (id,userId,status,submittedAt,updatedAt,decisionNote) VALUES (?,?,'draft',NULL,?,NULL)",args:[appId,parsed.data.userId,now]});appResult=await client.execute({sql:"SELECT id FROM application WHERE userId=?",args:[parsed.data.userId]})}
  const base=process.env.BETTER_AUTH_URL||new URL(request.url).origin;
  await sendAuthEmail(String(person.email),"Continue your Who’s Who Pakistan profile",`${base}/onboarding`,"Continue your professional profile");
  await client.execute({sql:"INSERT INTO application_event (id,applicationId,actorId,kind,note,createdAt) VALUES (?,?,?,'invitation_sent','Invitation email sent to member.',?)",args:[randomUUID(),String(appResult.rows[0].id),actor,now]});
  return NextResponse.json({ok:true});
 }
 if(action==="profile-save"||action==="unpublish-profile"){
  const rows=await client.execute({sql:"SELECT u.id,u.name,i.fullName,i.designation,i.organization,i.profession,i.city,i.description,i.contact,a.status FROM user u LEFT JOIN member_introduction i ON i.userId=u.id LEFT JOIN application a ON a.userId=u.id WHERE u.id=? AND u.role='member'",args:[parsed.data.userId]});const row=rows.rows[0];if(!row)return fail("Member profile not found.",404);
  if(action==="unpublish-profile"){
   await client.execute({sql:"UPDATE public_profile SET status='unpublished',publicationStatus='unpublished',updatedAt=? WHERE userId=?",args:[now,parsed.data.userId]});
   return NextResponse.json({ok:true});
  }
  if(row.status!=="approved")return fail("Only an approved application can be published.",409);
  const approved=parsed.data;
  if(approved.portraitFileId){const portrait=await client.execute({sql:"SELECT id FROM private_file WHERE id=? AND userId=? AND mimeType LIKE 'image/%'",args:[approved.portraitFileId,parsed.data.userId]});if(!portrait.rows.length)return fail("Choose an image uploaded by this member.",400)}
  const portfolio=await client.execute({sql:"SELECT kind,title,organization,period,description FROM portfolio_item WHERE userId=? ORDER BY sortOrder",args:[parsed.data.userId]});
  const all=portfolio.rows;
  const person:Person={
   slug:slugify(`${String(row.fullName||row.name)}-${String(row.profession||"")}`),name:String(row.fullName||row.name),profession:String(row.profession||"Professional"),professionSlug:slugify(String(row.profession||"profession")),city:String(row.city||""),country:"Pakistan",location:[row.city,"Pakistan"].filter(Boolean).join(", "),role:approved.title,eyebrow:"PROFESSIONAL PROFILE",tagline:approved.summary,overview:[approved.summary],bio:approved.biography,
   education:all.filter(x=>x.kind==="education").map(x=>`${x.title}${x.organization?` — ${x.organization}`:""}${x.period?` · ${x.period}`:""}`),
   career:all.filter(x=>x.kind==="career").map(x=>({period:String(x.period||""),title:String(x.title),organization:String(x.organization||""),description:String(x.description)})),
   contributions:all.filter(x=>x.kind==="contribution"||x.kind==="achievement").map(x=>({title:String(x.title),description:String(x.description)})),quote:"",relatedStories:[],researchSourceIds:[],portrait:approved.portraitFileId?`/api/public/profile-image/${approved.portraitFileId}`:"/images/people/portrait-placeholder.svg",thumbnail:approved.portraitFileId?`/api/public/profile-image/${approved.portraitFileId}`:"/images/people/portrait-placeholder.svg",dataStatus:"Editorial profile",isVerified:false,isApproved:true,recognitionLabels:[],displayStatus:"Published profile",metaDescription:approved.summary,facts:[{label:"Designation",value:String(row.designation||"")},{label:"Organization",value:String(row.organization||"")},{label:"City",value:String(row.city||"")}].filter(x=>x.value),
  };
  const collision=await client.execute({sql:"SELECT userId FROM public_profile WHERE slug=? AND userId<>?",args:[person.slug,parsed.data.userId]});
  if(collision.rows.length)person.slug=`${person.slug}-${parsed.data.userId.slice(-6)}`;
  const profileId=randomUUID();const slug=person.slug;const payload=JSON.stringify(person);const publish=approved.publish;
  await client.execute({sql:"INSERT INTO public_profile (id,userId,slug,payload,publishedPayload,publicationStatus,status,publishedAt,updatedAt) VALUES (?,?,?,?,?,? ,?,?,?) ON CONFLICT(userId) DO UPDATE SET slug=excluded.slug,payload=excluded.payload,publishedPayload=CASE WHEN ?=1 THEN excluded.payload ELSE public_profile.publishedPayload END,publicationStatus=CASE WHEN ?=1 THEN 'published' ELSE public_profile.publicationStatus END,status=excluded.status,publishedAt=CASE WHEN ?=1 THEN excluded.publishedAt ELSE public_profile.publishedAt END,updatedAt=excluded.updatedAt",args:[profileId,parsed.data.userId,slug,payload,publish?payload:null,publish?"published":"draft",publish?"published":"draft",publish?now:null,now,publish?1:0,publish?1:0,publish?1:0]});
  return NextResponse.json({ok:true,slug,published:publish});
 }
 if(action==="story-save"){
  const slug=slugify(parsed.data.title);if(!slug)return fail("Provide a usable title.");
  const coverFileId=parsed.data.coverFileId||null;
  const relatedPersonSlug=parsed.data.relatedPersonSlug||null;
  if(coverFileId){const cover=await client.execute({sql:"SELECT f.id FROM private_file f JOIN user uploader ON uploader.id=f.uploadedBy WHERE f.id=? AND f.purpose='story_cover' AND f.mimeType LIKE 'image/%' AND uploader.role='admin'",args:[coverFileId]});if(!cover.rows.length)return fail("Choose an editorial image uploaded by an administrator.",400)}
  if(relatedPersonSlug){const linked=await client.execute({sql:"SELECT slug FROM public_profile WHERE slug=? AND publicationStatus='published'",args:[relatedPersonSlug]});if(!linked.rows.length)return fail("Stories can be linked only to a currently published professional.",400)}
  const item={slug,title:parsed.data.title,subject:"",category:parsed.data.category,summary:parsed.data.summary,readingMinutes:Math.max(1,Math.ceil(parsed.data.body.trim().split(/\s+/).length/220)),standfirst:parsed.data.summary,dek:parsed.data.summary,sources:[],body:parsed.data.body.split(/\n\s*\n/).map(s=>s.trim()).filter(Boolean),image:coverFileId?`/api/public/profile-image/${coverFileId}`:"/images/stories/story-placeholder.svg",author:parsed.data.author,relatedPersonSlug:relatedPersonSlug||"",dataStatus:"Editorial content",isApproved:true,displayStatus:"Editorial story"};
  const id=parsed.data.id||randomUUID();
  await client.execute({sql:"INSERT INTO editorial_story (id,slug,title,category,summary,body,author,status,updatedAt,publishedAt,coverFileId,relatedPersonSlug) VALUES (?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET slug=excluded.slug,title=excluded.title,category=excluded.category,summary=excluded.summary,body=excluded.body,author=excluded.author,status=excluded.status,updatedAt=excluded.updatedAt,publishedAt=excluded.publishedAt,coverFileId=excluded.coverFileId,relatedPersonSlug=excluded.relatedPersonSlug",args:[id,slug,item.title,item.category,item.summary,JSON.stringify(item),item.author,parsed.data.status,now,parsed.data.status==="published"?now:null,coverFileId,relatedPersonSlug]});
  return NextResponse.json({ok:true,slug});
 }
 if(action==="category-save"){
  const slug=slugify(parsed.data.name);const id=parsed.data.id||randomUUID();
  await client.execute({sql:"INSERT INTO profession_category (id,name,slug,description,active,updatedAt) VALUES (?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,slug=excluded.slug,description=excluded.description,active=excluded.active,updatedAt=excluded.updatedAt",args:[id,parsed.data.name,slug,parsed.data.description,parsed.data.active?1:0,now]});
  return NextResponse.json({ok:true});
 }
 if(action==="category-toggle"){
  await client.execute({sql:"UPDATE profession_category SET active=?,updatedAt=? WHERE id=?",args:[parsed.data.active?1:0,now,parsed.data.id]});
  return NextResponse.json({ok:true});
 }
 return fail("Unsupported action.");
}

import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { client } from "@/lib/auth/db";
import { memberSession } from "@/lib/workspace/security";

const MAX_SIZE=4*1024*1024;
const mimeBySignature=(bytes:Uint8Array)=>{
  if(bytes.length>=5&&new TextDecoder().decode(bytes.slice(0,5))==="%PDF-")return "application/pdf";
  if(bytes[0]===0xff&&bytes[1]===0xd8&&bytes[2]===0xff)return "image/jpeg";
  if(bytes[0]===0x89&&new TextDecoder().decode(bytes.slice(1,4))==="PNG")return "image/png";
  if(new TextDecoder().decode(bytes.slice(0,4))==="RIFF"&&new TextDecoder().decode(bytes.slice(8,12))==="WEBP")return "image/webp";
  return null;
};
export async function POST(request:Request){
  const session=await memberSession(request);if(!session?.user)return NextResponse.json({error:"Sign in to upload a document."},{status:401});
  if(!(session.user as typeof session.user & {emailVerified?:boolean}).emailVerified)return NextResponse.json({error:"Verify your email before uploading."},{status:403});
  let form:FormData;try{form=await request.formData()}catch{return NextResponse.json({error:"Invalid upload."},{status:400})}
  const file=form.get("file");if(!(file instanceof File)||!file.size||file.size>MAX_SIZE)return NextResponse.json({error:"Choose a file smaller than 4 MB."},{status:400});
  const bytes=new Uint8Array(await file.arrayBuffer());const mime=mimeBySignature(bytes);
  if(!mime)return NextResponse.json({error:"Upload a PDF, JPEG, PNG, or WebP file."},{status:415});
  const appRows=await client.execute({sql:"SELECT id,status FROM application WHERE userId=?",args:[session.user.id]});
  if(appRows.rows[0]&&!["draft","needs_information"].includes(String(appRows.rows[0].status)))return NextResponse.json({error:"Submitted supporting information is preserved during review. New files can be added when the editorial team requests information."},{status:409});
  const appId=appRows.rows[0]?.id?String(appRows.rows[0].id):null;const id=randomUUID();const cleanName=file.name.replace(/[\\/\r\n\0]/g,"_").slice(0,180)||"supporting-document";
  await client.execute({sql:"INSERT INTO private_file (id,userId,applicationId,name,mimeType,byteSize,data,createdAt,purpose,uploadedBy) VALUES (?,?,?,?,?,?,?,?,?,?)",args:[id,session.user.id,appId,cleanName,mime,bytes.byteLength,bytes,Date.now(),"evidence",session.user.id]});
  return NextResponse.json({ok:true,id,name:cleanName,mimeType:mime,byteSize:bytes.byteLength});
}

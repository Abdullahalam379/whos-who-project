import { NextResponse } from "next/server";
import { client } from "@/lib/auth/db";
import { signedInUser } from "@/lib/workspace/security";
export async function GET(request:Request,{params}:{params:Promise<{id:string}>}){
 const session=await signedInUser(request);if(!session?.user)return NextResponse.json({error:"Sign in required."},{status:401});const {id}=await params;
 const result=await client.execute({sql:"SELECT f.userId,f.name,f.mimeType,f.data FROM private_file f WHERE f.id=?",args:[id]});const file=result.rows[0];if(!file)return NextResponse.json({error:"File not found."},{status:404});
 const role=(session.user as typeof session.user & {role?:string}).role;const authorized=file.userId===session.user.id||role==="admin";if(!authorized)return NextResponse.json({error:"Not permitted."},{status:403});
 const bytes=file.data instanceof Uint8Array?file.data:new Uint8Array(file.data as ArrayBuffer);const data=new ArrayBuffer(bytes.byteLength);new Uint8Array(data).set(bytes);
 return new Response(data,{headers:{"Content-Type":String(file.mimeType),"Content-Disposition":`attachment; filename*=UTF-8''${encodeURIComponent(String(file.name))}`,"X-Content-Type-Options":"nosniff","Cache-Control":"private, no-store"}});
}

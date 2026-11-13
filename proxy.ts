import { NextResponse,type NextRequest } from "next/server";
import { client,ensureAuthTables } from "@/lib/auth/db";
import { getPerson,getStory,demoMode } from "@/lib/data/public-content";

export async function proxy(request:NextRequest){
  const [,kind,slug]=request.nextUrl.pathname.split("/");
  let exists=false;
  if(demoMode){exists=Boolean(kind==="people"?await getPerson(slug):await getStory(slug))}
  else{
    await ensureAuthTables();
    const query=kind==="people"
      ? await client.execute({sql:"SELECT slug FROM public_profile WHERE publicationStatus='published' AND slug=? LIMIT 1",args:[slug]})
      : await client.execute({sql:"SELECT slug FROM editorial_story WHERE status='published' AND slug=? LIMIT 1",args:[slug]});
    exists=query.rows.length>0;
  }
  if(!exists)return NextResponse.rewrite(new URL("/404",request.url),{status:404});
  return NextResponse.next();
}

export const config={matcher:["/people/:slug","/stories/:slug"]};

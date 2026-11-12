import {NextResponse,type NextRequest} from "next/server";
import {getPerson,getStory} from "@/lib/data/public-content";

export async function proxy(request:NextRequest){
 const [,kind,slug]=request.nextUrl.pathname.split("/");
 const record=kind==="people"?await getPerson(slug):await getStory(slug);
 if(!record)return NextResponse.rewrite(new URL("/404",request.url),{status:404});
 return NextResponse.next();
}

export const config={matcher:["/people/:slug","/stories/:slug"]};

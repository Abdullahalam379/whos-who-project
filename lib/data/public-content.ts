import type { Person, Story } from "./types";
import { demoContextSources, demoPeople, demoStories } from "./mock-content";
import { client } from "@/lib/auth/db";
import { connection } from "next/server";
export type { CareerStage, ContextSource, Contribution, Person, Story } from "./types";
export const demoMode=process.env.DEMO_MODE==="true";
export const professions=[{slug:"business-enterprise",name:"Business & Enterprise",description:"Enterprise, leadership and stewardship."},{slug:"medicine-health",name:"Medicine & Health",description:"Care, health sciences and public wellbeing."},{slug:"science-technology",name:"Science & Technology",description:"Research, discovery and technological progress."},{slug:"education-research",name:"Education & Research",description:"Learning, scholarship and knowledge."},{slug:"arts-culture",name:"Arts & Culture",description:"Creative practice and cultural life."},{slug:"public-social-service",name:"Public & Social Service",description:"Civic contribution and public service."}];
// Production adapter intentionally remains empty until approved records are connected.
export async function getProfessionCategories(){
 // Demo mode must stay self-contained. In particular, never let a public
 // directory render trigger a request to whichever Turso database happens
 // to be configured in a developer's environment.
 if(demoMode)return professions;
 await connection();
 const result=await client.execute("SELECT name,slug,description FROM profession_category WHERE active=1 ORDER BY name");
 const configured=result.rows.map(row=>({name:String(row.name),slug:String(row.slug),description:String(row.description||"")}));
 if(!configured.length)return professions;
 // Demo people and stories stay in their own adapter; categories are editorial
 // configuration, so Admin-managed fields must remain discoverable in preview.
 const bySlug=new Map<string,{name:string;slug:string;description:string}>();
 for(const item of configured)bySlug.set(item.slug,item);
 return [...bySlug.values()];
}
export async function getPublicPeople(){
 if(demoMode)return demoPeople;
 await connection();
 const result=await client.execute("SELECT COALESCE(publishedPayload,payload) AS payload FROM public_profile WHERE publicationStatus='published' ORDER BY publishedAt DESC");
 return result.rows.flatMap(row=>{try{return [JSON.parse(String(row.payload)) as Person]}catch{return []}});
}
export async function getPerson(slug:string){return (await getPublicPeople()).find(x=>x.slug===slug)}
export async function getPublishedStories(){
 if(demoMode)return demoStories;
 await connection();
 const result=await client.execute("SELECT body FROM editorial_story WHERE status='published' ORDER BY publishedAt DESC");
 return result.rows.flatMap(row=>{try{return [JSON.parse(String(row.body)) as Story]}catch{return []}});
}
export async function getStory(slug:string){return (await getPublishedStories()).find(x=>x.slug===slug)}
export async function getContextSources(ids:string[]){return demoMode?demoContextSources.filter(source=>ids.includes(source.id)):[]}

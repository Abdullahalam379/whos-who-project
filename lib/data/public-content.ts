import type { Person, Story } from "./types";
import { demoContextSources, demoPeople, demoStories } from "./mock-content";
export type { CareerStage, ContextSource, Contribution, Person, Story } from "./types";
export const demoMode=process.env.DEMO_MODE==="true";
export const professions=[{slug:"business-enterprise",name:"Business & Enterprise",description:"Enterprise, leadership and stewardship."},{slug:"medicine-health",name:"Medicine & Health",description:"Care, health sciences and public wellbeing."},{slug:"science-technology",name:"Science & Technology",description:"Research, discovery and technological progress."},{slug:"education-research",name:"Education & Research",description:"Learning, scholarship and knowledge."},{slug:"arts-culture",name:"Arts & Culture",description:"Creative practice and cultural life."},{slug:"public-social-service",name:"Public & Social Service",description:"Civic contribution and public service."}];
// Production adapter intentionally remains empty until approved records are connected.
const productionPeople:Person[]=[];const productionStories:Story[]=[];
export async function getPublicPeople(){return demoMode?demoPeople:productionPeople}
export async function getPerson(slug:string){return (await getPublicPeople()).find(x=>x.slug===slug)}
export async function getPublishedStories(){return demoMode?demoStories:productionStories}
export async function getStory(slug:string){return (await getPublishedStories()).find(x=>x.slug===slug)}
export async function getContextSources(ids:string[]){return demoMode?demoContextSources.filter(source=>ids.includes(source.id)):[]}

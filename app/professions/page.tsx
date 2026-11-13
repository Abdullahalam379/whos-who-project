import { Suspense } from "react";
import { PublicPage,LinkGrid } from "@/components/public-page";
import { getProfessionCategories } from "@/lib/data/public-content";
export const metadata={title:"Professions | Who's Who Pakistan"};
export default function Page(){return <PublicPage kicker="FIELDS OF CONTRIBUTION" title="Professions" intro="Explore professional disciplines and the different ways people contribute. Browse the areas below to see matching published profiles."><Suspense fallback={<p className="result-count">Loading professional fields…</p>}><ProfessionContent/></Suspense><section className="page-note"><p className="eyebrow">DISCOVERY</p><h2>One directory, many disciplines.</h2><p>Professional fields are browse categories. Profile publication depends on the record being approved and prepared for public viewing.</p></section></PublicPage>}
async function ProfessionContent(){const professions=await getProfessionCategories();return <LinkGrid items={professions.map(p=>({...p,href:"/people?sector="+p.slug}))}/>}

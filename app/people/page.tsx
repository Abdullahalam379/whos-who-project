import { Suspense } from "react";
import { PublicPage } from "@/components/public-page";
import { Directory } from "@/components/directory";
import { getPublicPeople,getProfessionCategories } from "@/lib/data/public-content";
export const metadata={title:"Explore People | Who's Who Pakistan",description:"Browse published professional profiles."};
export default function Page(){return <PublicPage kicker="THE DIRECTORY" title="People & their work" intro="Explore professional journeys and contributions as approved profiles become available."><Suspense fallback={<p className="result-count">Loading directory…</p>}><DirectoryContent/></Suspense></PublicPage>}
async function DirectoryContent(){const [people,categories]=await Promise.all([getPublicPeople(),getProfessionCategories()]);return <Directory people={people} categories={categories.map(p=>p.name)}/>}

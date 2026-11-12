import { redirect } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";
import { LogoutButton } from "@/components/auth/auth-form";
import { requireMember,getIntroduction } from "@/lib/auth/session";
export const metadata={title:"Member dashboard | Who’s Who Pakistan",robots:{index:false,follow:false}};
export const instant = false;
export default function DashboardPage(){return <Suspense fallback={<div className="portal-card">Loading your member space…</div>}><DashboardContent/></Suspense>}
async function DashboardContent(){const member=await requireMember();const intro=await getIntroduction(member.id);if(!intro)redirect("/onboarding");return <section className="portal-card"><div className="portal-topline"><p className="eyebrow">MEMBER SPACE</p><LogoutButton/></div><p className="portal-kicker">WELCOME, {intro.fullName.toLocaleUpperCase()}</p><h1>Your member space<br/><em>is taking shape.</em></h1><p className="portal-lede">We’re preparing the next chapter of your Who’s Who Pakistan member experience. Your introduction is saved and ready for you to update.</p><div className="portal-profile"><div><span>PROFESSION</span><strong>{intro.profession}</strong></div><div><span>DESIGNATION</span><strong>{intro.designation}</strong></div><div><span>ORGANIZATION</span><strong>{intro.organization}</strong></div><div><span>LOCATION</span><strong>{intro.city}</strong></div></div><p className="portal-description">{intro.description}</p><Link className="button" href="/onboarding">Edit your introduction <span aria-hidden="true">→</span></Link><div className="portal-preview">COMING SOON <span>More member tools will appear here.</span></div></section>}

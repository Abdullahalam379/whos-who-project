import Link from "next/link";
import { Suspense } from "react";
import { LogoutButton } from "@/components/auth/auth-form";
import { requireAdmin } from "@/lib/auth/session";
export const metadata={title:"Admin | Who’s Who Pakistan",robots:{index:false,follow:false}};
export const instant = false;
export default function AdminPage(){return <Suspense fallback={<div className="portal-card">Loading Admin workspace…</div>}><AdminContent/></Suspense>}
async function AdminContent(){const admin=await requireAdmin();return <section className="portal-card admin-portal"><div className="portal-topline"><p className="eyebrow">ADMINISTRATOR SPACE</p><LogoutButton/></div><p className="portal-kicker">RESTRICTED ACCOUNT · {admin.email}</p><h1>Admin workspace<br/><em>coming soon.</em></h1><p className="portal-lede">The administrative workspace is being prepared. This protected area is available only to designated Admin accounts.</p><div className="portal-preview">COMING SOON <span>Management tools are not active in this stage.</span></div><Link className="hero-secondary" href="/">Return to public website <span aria-hidden="true">→</span></Link></section>}

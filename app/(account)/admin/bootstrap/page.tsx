import { AdminBootstrap } from "@/components/auth/admin-bootstrap";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth/session";
export const metadata={title:"Initial Admin setup | Who’s Who Pakistan",robots:{index:false,follow:false}};
export const instant = false;
export default function AdminBootstrapPage(){return <Suspense fallback={<section className="auth-card">Loading secure setup…</section>}><AdminBootstrapContent/></Suspense>}
async function AdminBootstrapContent(){const member=await getCurrentUser();const initialEmail=process.env.INITIAL_ADMIN_EMAIL?.toLowerCase();const eligible=Boolean(member&&member.email.toLowerCase()===initialEmail&&(member as typeof member & {emailVerified?:boolean}).emailVerified);return <section className="auth-card"><p className="eyebrow">ONE-TIME SETUP</p><h1>Initial Admin access</h1><p className="auth-intro">The first administrator is created only for the configured, verified Admin email. Normal member accounts cannot gain Admin access.</p>{!member?<a className="auth-submit" href="/admin/login">Sign in to continue <span aria-hidden="true">→</span></a>:eligible?<AdminBootstrap/>:<p className="auth-message" role="status">Sign in with the verified initial Admin email configured for this project to continue.</p>}</section>}

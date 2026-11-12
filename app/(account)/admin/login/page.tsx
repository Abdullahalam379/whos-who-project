import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";
export const metadata={title:"Admin sign in | Who’s Who Pakistan",robots:{index:false,follow:false}};
export default function AdminLoginPage(){return <section className="auth-card"><p className="eyebrow">RESTRICTED ACCESS</p><h1>Admin sign in</h1><p className="auth-intro">This separate entry is for designated administrators. Member accounts cannot access Admin pages.</p><AuthForm mode="admin" googleEnabled={Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET)}/><p className="auth-switch"><Link href="/login">Member sign in</Link></p></section>}


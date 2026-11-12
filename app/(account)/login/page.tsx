import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";
export const metadata={title:"Member sign in | Who’s Who Pakistan",robots:{index:false,follow:false}};
export default function LoginPage(){return <section className="auth-card"><p className="eyebrow">MEMBER ACCESS</p><h1>Welcome back</h1><p className="auth-intro">Sign in to continue to your personal member space.</p><AuthForm mode="login" googleEnabled={Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET)}/><p className="auth-switch">New to the member portal? <Link href="/register">Create an account</Link></p></section>}


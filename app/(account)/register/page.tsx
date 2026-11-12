import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";
export const metadata={title:"Create a member account | Who’s Who Pakistan",robots:{index:false,follow:false}};
export default function RegisterPage(){return <section className="auth-card"><p className="eyebrow">MEMBER ACCESS</p><h1>Create your account</h1><p className="auth-intro">Begin with a secure account. You’ll verify your email before adding a short professional introduction.</p><AuthForm mode="register" googleEnabled={Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET)}/><p className="auth-switch">Already registered? <Link href="/login">Sign in</Link></p></section>}


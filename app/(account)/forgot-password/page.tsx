import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";
export const metadata={title:"Password recovery | Who’s Who Pakistan",robots:{index:false,follow:false}};
export default function ForgotPasswordPage(){return <section className="auth-card"><p className="eyebrow">ACCOUNT RECOVERY</p><h1>Reset your password</h1><p className="auth-intro">Enter the email address on your account. If it exists, we’ll send a secure recovery link.</p><AuthForm mode="forgot"/><p className="auth-switch"><Link href="/login">Return to sign in</Link></p></section>}

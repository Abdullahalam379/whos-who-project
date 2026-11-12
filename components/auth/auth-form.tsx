"use client";
import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type Mode = "register" | "login" | "admin" | "forgot";
export function AuthForm({ mode, googleEnabled = false }: { mode: Mode; googleEnabled?: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false); const [message, setMessage] = useState("");
  const registering = mode === "register"; const forgot = mode === "forgot"; const admin = mode === "admin";
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage("");
    const form = new FormData(event.currentTarget); const email = String(form.get("email") || "");
    const endpoint = forgot ? "/api/auth/request-password-reset" : registering ? "/api/auth/sign-up/email" : "/api/auth/sign-in/email";
    const payload = forgot ? { email, redirectTo: "/reset-password" } : registering ? { name: form.get("name"), email, password: form.get("password"), callbackURL: "/onboarding" } : { email, password: form.get("password"), callbackURL: admin ? "/admin" : "/dashboard" };
    try {
      const response = await fetch(endpoint, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || data.error || "Unable to complete this request.");
      if (forgot || registering) setMessage(forgot ? "If an account exists for this address, password reset instructions have been sent." : "Check your inbox to verify your email. The verification link will continue onboarding.");
      else router.push(admin ? "/admin" : "/dashboard");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Please try again."); }
    finally { setBusy(false); }
  }
  async function google() {
    setBusy(true); setMessage("");
    try { const response = await fetch("/api/auth/sign-in/social", { method:"POST", headers:{"content-type":"application/json"}, body:JSON.stringify({provider:"google",callbackURL:admin?"/admin":"/onboarding"}) }); const data=await response.json(); if(!response.ok||!data.url) throw new Error(data.message||"Google sign-in is not configured yet."); window.location.assign(data.url); }
    catch(error){setMessage(error instanceof Error?error.message:"Unable to begin Google sign-in.");setBusy(false);}
  }
  return <div className="auth-form-wrap">{!forgot&&googleEnabled&&<button className="auth-google" type="button" onClick={google} disabled={busy}><span className="google-mark" aria-hidden="true">G</span>Continue with Google</button>}{!forgot&&!googleEnabled&&<p className="auth-provider-pending">Google sign-in will be available when OAuth credentials are connected.</p>}{!forgot&&<div className="auth-divider"><span>or continue with email</span></div>}<form className="auth-form" onSubmit={submit}>{registering&&<label>Full name<input name="name" autoComplete="name" required minLength={2}/></label>}<label>Email address<input name="email" type="email" autoComplete="email" required/></label>{!forgot&&<label>Password<input name="password" type="password" autoComplete={registering?"new-password":"current-password"} required minLength={8}/></label>}{mode==="login"&&<div className="auth-inline"><Link href="/forgot-password">Forgot password?</Link></div>}<button className="auth-submit" disabled={busy}>{busy?"Please wait…":forgot?"Send recovery link":registering?"Create member account":admin?"Sign in to Admin":"Sign in"}<span aria-hidden="true">→</span></button></form>{message&&<p className="auth-message" role="status">{message}</p>}</div>;
}

export function LogoutButton(){const [busy,setBusy]=useState(false);const router=useRouter();async function signOut(){setBusy(true);await fetch("/api/auth/sign-out",{method:"POST",headers:{"content-type":"application/json"},body:"{}"});router.push("/");router.refresh();}return <button className="auth-logout" type="button" disabled={busy} onClick={signOut}>{busy?"Signing out…":"Log out"}</button>}

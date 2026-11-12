import { redirect } from "next/navigation";
import { IntroductionForm } from "@/components/auth/introduction-form";
import { getCurrentUser,getIntroduction } from "@/lib/auth/session";
import { Suspense } from "react";
export const metadata={title:"Professional introduction | Who’s Who Pakistan",robots:{index:false,follow:false}};
export const instant = false;
export default function OnboardingPage(){return <Suspense fallback={<section className="auth-card">Loading your introduction…</section>}><OnboardingContent/></Suspense>}
async function OnboardingContent(){const member=await getCurrentUser();if(!member)redirect("/login?next=%2Fonboarding");if((member as typeof member & {role?:string}).role==="admin")redirect("/admin");if(!(member as typeof member & {emailVerified?:boolean}).emailVerified) return <section className="auth-card"><p className="eyebrow">ONE QUICK STEP</p><h1>Verify your email</h1><p className="auth-intro">Follow the verification link we sent you, then return here to complete your introduction.</p></section>;const existing=await getIntroduction(member.id);return <section className="auth-card onboarding-card"><p className="eyebrow">YOUR MEMBER INTRODUCTION</p><h1>{existing?"Edit your introduction":"Tell us a little about yourself"}</h1><p className="auth-intro">A short introduction helps personalize your member space. You can edit it any time.</p><IntroductionForm initial={existing}/></section>}


import { IntroductionForm } from "@/components/auth/introduction-form";
import { getCurrentUser,getIntroduction } from "@/lib/auth/session";
import { getMemberWorkspace } from "@/lib/workspace/data";
export const metadata={title:"My Profile | Who’s Who Pakistan",robots:{index:false,follow:false}};
export const instant = false;
export default async function ProfilePage(){const user=await getCurrentUser();if(!user)return null;const [intro,workspace]=await Promise.all([getIntroduction(user.id),getMemberWorkspace(user.id)]);const locked=Boolean(workspace.application&&workspace.application.status!=="draft");return <><header className="workspace-page-heading"><p className="eyebrow">MEMBER PROFILE</p><h1>My introduction</h1><p>These details stay private unless prepared and published separately by an administrator.</p></header><section className="workspace-panel"><IntroductionForm initial={intro} locked={locked}/></section></>}

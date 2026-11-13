import { Suspense, type ReactNode } from "react";
import { requireMember } from "@/lib/auth/session";
import { WorkspaceShell } from "@/components/workspace/shell";
export default function MemberWorkspaceLayout({children}:{children:ReactNode}){return <Suspense fallback={<div className="portal-card">Loading your workspace…</div>}><MemberShell>{children}</MemberShell></Suspense>}
async function MemberShell({children}:{children:ReactNode}){const user=await requireMember();return <WorkspaceShell kind="member" name={user.name} email={user.email}>{children}</WorkspaceShell>}

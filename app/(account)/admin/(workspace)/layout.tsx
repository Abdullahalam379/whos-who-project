import { Suspense, type ReactNode } from "react";
import { requireAdmin } from "@/lib/auth/session";
import { WorkspaceShell } from "@/components/workspace/shell";
export default function AdminWorkspaceLayout({children}:{children:ReactNode}){return <Suspense fallback={<div className="portal-card">Loading administrator workspace…</div>}><AdminShell>{children}</AdminShell></Suspense>}
async function AdminShell({children}:{children:ReactNode}){const user=await requireAdmin();return <WorkspaceShell kind="admin" name={user.name} email={user.email}>{children}</WorkspaceShell>}

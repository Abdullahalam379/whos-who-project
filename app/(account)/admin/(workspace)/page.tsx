import Link from "next/link";
import Image from "next/image";
import { getAdminOverview } from "@/lib/workspace/data";
import { StatusBadge, WorkspaceIcon, WorkspacePanel, WorkspaceSectionHeading } from "@/components/workspace/workspace-ui";

export const metadata = { title: "Admin Overview | Who’s Who Pakistan", robots: { index: false, follow: false } };
export const instant = false;

export default async function AdminPage() {
  const data = await getAdminOverview();
  return <>
    <header className="workspace-welcome admin-welcome" aria-labelledby="admin-welcome-title">
      <div className="admin-welcome-copy"><p className="eyebrow">EDITORIAL MANAGEMENT</p><h1 id="admin-welcome-title">Manage the <em>editorial record.</em></h1><p>Review registrations, follow applications, and prepare public biographies for publication.</p><Link className="workspace-button" href="/admin/applications">Open review queue <WorkspaceIcon name="arrow" size={16}/></Link></div>
      <div className="admin-welcome-visual"><Image className="admin-welcome-art" src="/images/hero/whoswho-encyclopedia.webp" alt="Who's Who Pakistan encyclopedia concept beside Minar-e-Pakistan" fill priority sizes="(max-width: 760px) 100vw, 28vw"/><span>PUBLICATION CONCEPT ARTWORK</span></div>
      <aside className="admin-welcome-aside" aria-label="Application queue"><span>APPLICATIONS TO REVIEW</span><strong>{data.pendingCount}</strong><small>Submitted, in review, or awaiting information</small><Link href="/admin/applications">Review applications <WorkspaceIcon name="arrow" size={14}/></Link></aside>
    </header>
    <div className="workspace-stat-grid admin-stat-grid">
      <article className="workspace-stat workspace-stat-featured"><WorkspaceIcon name="people"/><span>REGISTERED PROFESSIONALS</span><strong>{data.memberCount}</strong><small>{data.newMemberCount} joined in the last 7 days</small></article>
      <article className="workspace-stat"><WorkspaceIcon name="application"/><span>APPLICATIONS TO REVIEW</span><strong>{data.pendingCount}</strong><small>Submitted, in review or awaiting information</small></article>
      <article className="workspace-stat"><WorkspaceIcon name="stories"/><span>PUBLISHED BIOGRAPHIES</span><strong>{data.publishedCount}</strong><small>Live on the public directory</small></article>
      <article className="workspace-stat"><WorkspaceIcon name="messages"/><span>UNREAD MESSAGES</span><strong>{data.unreadCount}</strong><small>Member correspondence</small></article>
    </div>
    <div className="admin-overview-grid">
      <WorkspacePanel className="admin-registrations-panel">
        <WorkspaceSectionHeading eyebrow="RECENT REGISTRATIONS" title="New professionals" action={<Link className="workspace-text-link" href="/admin/professionals">View all <WorkspaceIcon name="arrow" size={14}/></Link>}/>
        {data.registrations.length ? <div className="workspace-table-wrap"><table className="workspace-table workspace-table--registrations"><thead><tr><th scope="col">Professional</th><th scope="col">Field</th><th scope="col">Organization</th><th scope="col">Joined</th><th scope="col">Next step</th></tr></thead><tbody>{data.registrations.map((person, index) => { const name=String(person.name); const initials=name.split(/\s+/).slice(0,2).map(part=>part[0]?.toUpperCase()).join("")||"•"; return <tr key={String(person.id || index)}><td><Link className="registration-person" href={`/admin/professionals/${person.id}`}><span className="registration-avatar" aria-hidden="true">{initials}</span><span><strong>{name}</strong><small>{String(person.email)}</small></span></Link></td><td>{String(person.profession || "—")}</td><td>{String(person.organization || "—")}</td><td>{new Date(Number(person.createdAt)).toLocaleDateString()}</td><td><StatusBadge status={String(person.applicationStatus || "draft")}>{String(person.applicationStatus || "registered").replaceAll("_", " ")}</StatusBadge></td></tr>;})}</tbody></table></div> : <div className="workspace-empty-inline">No member registrations have been recorded yet.</div>}
      </WorkspacePanel>
      <WorkspacePanel className="admin-queue"><WorkspaceSectionHeading eyebrow="REVIEW QUEUE" title="Applications needing attention" action={data.pendingCount>0?<span className="queue-count">{data.pendingCount}</span>:undefined}/>{data.applications.length ? <ul className="queue-list">{data.applications.slice(0, 6).map((application, index) => <li key={String(application.id || index)}><Link href={`/admin/applications/${application.id}`}><span className="queue-item-initial" aria-hidden="true">{String(application.name).split(/\s+/).slice(0,2).map(part=>part[0]?.toUpperCase()).join("")}</span><span className="queue-item-copy"><strong>{String(application.name)}</strong><small>{String(application.profession || "Professional")} · {String(application.city || "Pakistan")}</small></span><StatusBadge status={String(application.status)}/></Link></li>)}</ul> : <div className="workspace-empty-inline">Submitted applications will appear here when members choose to apply.</div>}<Link className="workspace-button workspace-button-light" href="/admin/applications">Open applications <WorkspaceIcon name="arrow" size={15}/></Link></WorkspacePanel>
      <WorkspacePanel className="admin-access-panel"><WorkspaceSectionHeading eyebrow="EDITORIAL DESK" title="Manage the public record"/><div className="admin-quick-links"><Link href="/admin/professionals"><span className="action-icon"><WorkspaceIcon name="people"/></span><strong>Professionals</strong><small>Browse member records</small><WorkspaceIcon name="arrow" size={15}/></Link><Link href="/admin/public-profiles"><span className="action-icon"><WorkspaceIcon name="stories"/></span><strong>Public biographies</strong><small>Prepare and publish profiles</small><WorkspaceIcon name="arrow" size={15}/></Link><Link href="/admin/stories"><span className="action-icon"><WorkspaceIcon name="application"/></span><strong>Stories & content</strong><small>Draft and publish articles</small><WorkspaceIcon name="arrow" size={15}/></Link><Link href="/admin/settings"><span className="action-icon"><WorkspaceIcon name="settings"/></span><strong>Categories & settings</strong><small>Maintain professional fields</small><WorkspaceIcon name="arrow" size={15}/></Link></div></WorkspacePanel>
    </div>
  </>;
}

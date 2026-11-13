import Link from "next/link";
import { getCurrentUser, getIntroduction } from "@/lib/auth/session";
import { getMemberWorkspace } from "@/lib/workspace/data";
import { SubmitApplication } from "@/components/workspace/forms";

export const metadata = { title: "My Application | Who’s Who Pakistan", robots: { index: false, follow: false } };
export const instant = false;

type Event = { id: string; kind: string; note: string | null; createdAt: number; actorName: string };

export default async function ApplicationPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const [workspace, intro] = await Promise.all([getMemberWorkspace(user.id), getIntroduction(user.id)]);
  const status = workspace.application?.status || "draft";
  const submitted = status !== "draft";

  return <>
    <header className="workspace-page-heading">
      <p className="eyebrow">EDITORIAL CONSIDERATION</p>
      <h1>My application</h1>
      <p>Follow the current state of your submission and read the application history. Public publication is a separate editorial step.</p>
    </header>
    <SubmitApplication status={workspace.application?.status || null} canSubmit={Boolean(intro)} />
    <section className="workspace-panel">
      <p className="eyebrow">{submitted ? "SAVED APPLICATION RECORD" : "SUBMISSION CHECKLIST"}</p>
      <h2>{submitted ? "Information included in your application" : "Before you submit"}</h2>
      <ul className="check-list">
        <li><span aria-hidden="true">{intro ? "✓" : "—"}</span><div><strong>Basic introduction</strong><p>{intro ? "Your introduction is saved." : <>Complete your introduction in <Link href="/dashboard/profile">My Profile</Link>.</>}</p></div></li>
        <li><span aria-hidden="true">{workspace.portfolioCount ? "✓" : "—"}</span><div><strong>Professional portfolio</strong><p>{workspace.portfolioCount ? `${workspace.portfolioCount} portfolio entries saved.` : <>Add career or education details in <Link href="/dashboard/portfolio">Professional Portfolio</Link>.</>}</p></div></li>
        <li><span aria-hidden="true">{workspace.files.length ? "✓" : "○"}</span><div><strong>Supporting documents</strong><p>{workspace.files.length ? `${workspace.files.length} private file(s) attached.` : "Supporting material is optional and can be added to your portfolio."}</p></div></li>
      </ul>
    </section>
    <section className="workspace-panel">
      <p className="eyebrow">STATUS HISTORY</p>
      <h2>Application timeline</h2>
      {workspace.events.length ? <ol className="activity-list">{(workspace.events as Event[]).map(event => <li key={event.id}><span className="activity-marker" /><div><strong>{event.kind.replaceAll("_", " ")}</strong><p>{event.note || "Status recorded."}</p><small>Recorded by {event.actorName}</small></div><time dateTime={new Date(event.createdAt).toISOString()}>{new Date(event.createdAt).toLocaleString()}</time></li>)}</ol> : <div className="workspace-empty-inline">No application events yet. You can review your draft before submitting.</div>}
    </section>
    {status === "needs_information" && <section className="workspace-panel next-step-panel"><p className="eyebrow">ACTION REQUESTED</p><h2>The editorial team needs a response</h2><p>Read the request and reply in your private message thread.</p><Link className="workspace-button" href="/dashboard/messages">Open Messages & Requests <span>→</span></Link></section>}
  </>;
}

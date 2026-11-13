import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { requireMember, getIntroduction } from "@/lib/auth/session";
import { getMemberWorkspace } from "@/lib/workspace/data";
import { StatusBadge, WorkspaceIcon, WorkspacePanel, WorkspaceSectionHeading } from "@/components/workspace/workspace-ui";

export const metadata = { title: "Member dashboard | Who’s Who Pakistan", robots: { index: false, follow: false } };
export const instant = false;

type Event = { id: string; kind: string; note: string | null; createdAt: number; actorName: string };

export default async function DashboardPage() {
  const member = await requireMember();
  const intro = await getIntroduction(member.id);
  if (!intro) redirect("/onboarding");
  const workspace = await getMemberWorkspace(member.id);
  const status = workspace.application?.status || "draft";
  const statusLabel = status.replaceAll("_", " ");
  const reviewStarted = ["in_review", "needs_information", "approved", "declined"].includes(status);
  const submitted = status !== "draft";
  const decisionMade = status === "approved" || status === "declined";
  const nextStep = status === "needs_information"
    ? { title: "A response is requested", body: "Read the editorial team's message and respond in your private thread.", href: "/dashboard/messages", action: "Open messages" }
    : status === "approved"
      ? { title: "Approved for preparation", body: "The editorial team can now prepare a public biography. Approval does not publish it automatically.", href: "/dashboard/application", action: "Review application" }
      : status === "declined"
        ? { title: "A decision has been recorded", body: "Read the application timeline and contact the team through your private thread if you need clarification.", href: "/dashboard/application", action: "View decision" }
        : status === "in_review" || status === "submitted"
          ? { title: "Your application is with the editorial team", body: "Submitted details are preserved during review. Requests and decisions appear here and in your messages.", href: "/dashboard/application", action: "View application" }
          : { title: "Your draft is in your hands", body: "Your saved introduction and portfolio remain private until you submit them for consideration.", href: "/dashboard/portfolio", action: "Continue portfolio" };

  return <div className="member-overview">
    <header className="workspace-welcome member-welcome" aria-labelledby="member-welcome-title">
      <div className="member-welcome-copy"><p className="eyebrow">YOUR PROFESSIONAL WORKSPACE</p><h1 id="member-welcome-title">Welcome back, <em>{intro.fullName.split(" ")[0]}</em></h1><p>Keep your professional record in one place and follow its progress with the editorial team.</p><div className="welcome-actions"><Link className="workspace-button" href={status === "draft" ? "/dashboard/portfolio" : "/dashboard/application"}>{status === "draft" ? "Continue your portfolio" : "View your application"}<WorkspaceIcon name="arrow" size={16}/></Link><Link className="workspace-quiet-link" href="/dashboard/profile">Edit introduction</Link></div></div>
      <div className="member-welcome-visual"><Image className="member-welcome-art" src="/images/hero/whoswho-encyclopedia.webp" alt="Who's Who Pakistan encyclopedia concept beside Minar-e-Pakistan" fill priority sizes="(max-width: 760px) 100vw, 28vw"/><span>DOCUMENTING PROFESSIONAL JOURNEYS</span></div>
      <aside className="member-welcome-status" aria-label="Your application status"><span>APPLICATION STATUS</span><StatusBadge status={status}>{statusLabel}</StatusBadge><p>{status === "draft" ? "Your saved record is private and ready for you to continue." : status === "needs_information" ? "The editorial team is waiting for your response." : status === "approved" ? "Approved for editorial preparation. Publication is separate." : status === "declined" ? "A decision has been recorded for your application." : "Your submitted record is with the editorial team."}</p><Link href={status === "needs_information" ? "/dashboard/messages" : "/dashboard/application"}>{status === "needs_information" ? "Respond to the team" : "View application"} <WorkspaceIcon name="arrow" size={14}/></Link></aside>
    </header>
    <div className="workspace-stat-grid member-stat-grid">
      <article className="workspace-stat"><WorkspaceIcon name="person"/><span>PROFESSIONAL FIELD</span><strong>{intro.profession}</strong><small>{intro.city}, Pakistan</small></article>
      <article className="workspace-stat"><WorkspaceIcon name="portfolio"/><span>PORTFOLIO ENTRIES</span><strong>{workspace.portfolioCount}</strong><small>Career, education and contributions</small></article>
      <article className="workspace-stat"><WorkspaceIcon name="clip"/><span>SUPPORTING FILES</span><strong>{workspace.files.length}</strong><small>Private to you and the review team</small></article>
      <article className="workspace-stat"><WorkspaceIcon name="application"/><span>APPLICATION</span><strong>{statusLabel}</strong><small>{workspace.application?.submittedAt ? `Submitted ${new Date(workspace.application.submittedAt).toLocaleDateString()}` : "Not yet submitted"}</small></article>
    </div>
    <div className="member-overview-grid">
      <WorkspacePanel className="member-actions-panel"><WorkspaceSectionHeading eyebrow="YOUR WORKSPACE" title="A considered record, built step by step."/><div className="workspace-action-list"><Link href="/dashboard/profile"><span className="action-icon"><WorkspaceIcon name="person"/></span><span><strong>Introduction</strong><small>Your name, professional role and background</small></span><WorkspaceIcon name="arrow" size={16}/></Link><Link href="/dashboard/portfolio"><span className="action-icon"><WorkspaceIcon name="portfolio"/></span><span><strong>Professional portfolio</strong><small>Career, education, achievements and contributions</small></span><WorkspaceIcon name="arrow" size={16}/></Link><Link href="/dashboard/application"><span className="action-icon"><WorkspaceIcon name="application"/></span><span><strong>My application</strong><small>Submission status, messages and decision history</small></span><WorkspaceIcon name="arrow" size={16}/></Link></div></WorkspacePanel>
      <WorkspacePanel className="member-progress-panel"><WorkspaceSectionHeading eyebrow="APPLICATION PROGRESS" title="Where things stand"/><ol className="progress-timeline"><li className="is-complete"><span className="progress-marker"><WorkspaceIcon name="check" size={13}/></span><div><strong>Introduction saved</strong><small>Your professional details are in your private workspace.</small></div></li><li className={submitted ? "is-complete" : "is-current"}><span className="progress-marker">{submitted ? <WorkspaceIcon name="check" size={13}/> : "02"}</span><div><strong>Submit for consideration</strong><small>{submitted ? "Your record has been submitted." : "Complete your portfolio when you are ready."}</small></div></li><li className={reviewStarted ? (decisionMade ? "is-complete" : "is-current") : ""}><span className="progress-marker">{reviewStarted ? <WorkspaceIcon name={decisionMade ? "check" : "application"} size={13}/> : "03"}</span><div><strong>Editorial review</strong><small>{status === "needs_information" ? "The team has requested more information." : reviewStarted ? "Your application is with the editorial team." : "Review begins after submission."}</small></div></li><li className={decisionMade ? "is-complete" : ""}><span className="progress-marker">{decisionMade ? <WorkspaceIcon name="check" size={13}/> : "04"}</span><div><strong>Decision</strong><small>{status === "approved" ? "Approved for editorial preparation. Publication is separate." : status === "declined" ? "A decision has been recorded in your application." : "A decision will appear here when recorded."}</small></div></li></ol><div className="next-step-callout"><p className="eyebrow">YOUR NEXT STEP</p><p>{nextStep.body}</p><Link className="workspace-text-link" href={nextStep.href}>{nextStep.action}<WorkspaceIcon name="arrow" size={14}/></Link></div></WorkspacePanel>
    </div>
    <WorkspacePanel className="member-publication-panel"><WorkspaceSectionHeading eyebrow="PUBLIC BIOGRAPHY" title={workspace.publicProfile?.publicationStatus === "published" ? "Your biography is published" : workspace.publicProfile?.publicationStatus === "unpublished" ? "Your biography is unpublished" : workspace.publicProfile ? "In editorial preparation" : "Not published yet"}/>{workspace.publicProfile?.publicationStatus === "published" ? <div className="member-publication-status"><p>Your approved editorial biography is available in the public directory.</p><Link className="workspace-button workspace-button-light" href={`/people/${workspace.publicProfile.slug}`} target="_blank" rel="noreferrer">View public profile <WorkspaceIcon name="arrow" size={14}/></Link></div> : <p className="member-publication-copy">{workspace.publicProfile?.publicationStatus === "unpublished" ? "It is no longer listed on the public directory. The editorial team can prepare it again if appropriate." : "Application approval and biography publication are separate. A public biography appears only after editorial preparation and publication."}</p>}</WorkspacePanel>
    <WorkspacePanel className="activity-panel"><WorkspaceSectionHeading eyebrow="RECENT ACTIVITY" title="Application history" action={<Link className="workspace-text-link" href="/dashboard/application">View full history <WorkspaceIcon name="arrow" size={14}/></Link>}/>{workspace.events.length ? <ol className="activity-list">{(workspace.events as Event[]).slice(0, 5).map(event => <li key={event.id}><span className="activity-marker"/><div><strong>{event.kind.replaceAll("_", " ")}</strong><p>{event.note || "Application updated."}</p></div><time dateTime={new Date(event.createdAt).toISOString()}>{new Date(event.createdAt).toLocaleDateString()}</time></li>)}</ol> : <div className="workspace-empty-inline">Your application activity will appear here once you submit for consideration.</div>}</WorkspacePanel>
  </div>;
}

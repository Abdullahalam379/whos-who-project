import Link from "next/link";
import { EditorialStoryForm } from "@/components/workspace/editorial-editors";
import { WorkspacePanel } from "@/components/workspace/workspace-ui";
import { workspaceQuery } from "@/lib/workspace/data";

export const metadata = { title: "Stories & Content | Admin | Who’s Who Pakistan", robots: { index: false, follow: false } };
export const instant = false;

export default async function StoriesAdminPage() {
  const [stories, profiles] = await Promise.all([
    workspaceQuery("SELECT id,slug,title,category,summary,author,status,updatedAt FROM editorial_story ORDER BY updatedAt DESC"),
    workspaceQuery("SELECT slug,publishedPayload FROM public_profile WHERE publicationStatus='published' ORDER BY publishedAt DESC"),
  ]);
  const publishedPeople = profiles.flatMap((row) => {
    try {
      const person = JSON.parse(String(row.publishedPayload)) as { name?: string };
      return [{ slug: String(row.slug), name: person.name || String(row.slug) }];
    } catch {
      return [];
    }
  });

  return <>
    <header className="workspace-page-heading editorial-page-heading">
      <p className="eyebrow">EDITORIAL DESK</p>
      <h1>Stories &amp; content</h1>
      <p>Prepare editorial articles, connect them to published biographies, and choose when each piece appears publicly.</p>
    </header>
    <WorkspacePanel className="story-library-panel">
      <div className="panel-title-row"><div><p className="eyebrow">STORY LIBRARY</p><h2>{stories.length} editorial record{stories.length === 1 ? "" : "s"}</h2></div></div>
      {stories.length ? <ul className="content-list">{stories.map((story, index) => <li key={String(story.id || index)}>
        <div><strong>{String(story.title)}</strong><small>{String(story.category)} · {String(story.author)} · Updated {new Date(Number(story.updatedAt)).toLocaleDateString()}</small></div>
        <span className={`status-chip status-${String(story.status)}`}>{String(story.status)}</span>
        <Link className="workspace-text-link" href={`/admin/stories/${story.id}`}>Edit story</Link>
      </li>)}</ul> : <div className="workspace-empty-inline">There are no editorial stories yet. Start a private draft below.</div>}
    </WorkspacePanel>
    <EditorialStoryForm publishedPeople={publishedPeople} />
  </>;
}

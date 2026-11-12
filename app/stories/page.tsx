import Image from "next/image";
import Link from "next/link";
import { PublicPage, EmptyState } from "@/components/public-page";
import { StoryCard } from "@/components/content-cards";
import { demoMode, getPublishedStories } from "@/lib/data/public-content";

export const metadata = {
  title: "Stories & Interviews | Who’s Who Pakistan",
  description: "Editorial journeys and professional perspectives.",
};

export default async function Page() {
  const stories = await getPublishedStories();
  const [lead, ...others] = stories;

  return (
    <PublicPage kicker="EDITORIAL" title="Stories behind the work" intro="Perspectives on the ideas, decisions and disciplines shaping professional life.">
      {lead ? <>
        <article className="stories-feature">
          <Link className="stories-feature-image" href={`/stories/${lead.slug}`} aria-label={`Read ${lead.title}`}>
            <Image src={lead.image} alt={`Concept cover illustration for “${lead.title}”`} fill priority sizes="(max-width: 760px) 100vw, 62vw" />
            <span>{lead.dataStatus === "fictional_editorial_demo" ? "LEAD FEATURE · CONCEPT PREVIEW" : "LEAD FEATURE"}</span>
          </Link>
          <div className="stories-feature-copy">
            <p className="eyebrow">{lead.category} <span aria-hidden="true">·</span> {lead.readingMinutes} MIN READ</p>
            <h2><Link href={`/stories/${lead.slug}`}>{lead.title}</Link></h2>
            <p>{lead.standfirst}</p>
            <Link className="inline-link" href={`/stories/${lead.slug}`}>Read the feature <span aria-hidden="true">→</span></Link>
          </div>
        </article>
        <div className="stories-section-head"><div><p className="eyebrow">THE JOURNAL</p><h2>More perspectives</h2></div><p>Six complete concept articles, each paired with original illustrative artwork.</p></div>
        <div className="story-grid">{others.map((story) => <StoryCard key={story.slug} story={story} />)}</div>
        {demoMode && <p className="directory-preview-note">Concept preview: all articles, personas, and photographs are fictional demonstrations. Context references do not verify the people or their imagined work.</p>}
      </> : <EmptyState title="Editorial stories are being prepared" body="Approved interviews and features will appear here when ready for publication." />}
      <section className="page-note stories-invitation">
        <p className="eyebrow">A PUBLICATION IN MANY VOICES</p>
        <h2>Ideas, practice and professional journeys.</h2>
        <p>Editorial features can offer a closer view of the questions and experiences shaping a field.</p>
        <Link className="inline-link" href="/people">Discover professional profiles →</Link>
      </section>
    </PublicPage>
  );
}

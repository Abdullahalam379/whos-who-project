import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PersonCard, StoryCard } from "@/components/content-cards";
import { PublicPage } from "@/components/public-page";
import { demoMode, getContextSources, getPerson, getPublishedStories, getStory } from "@/lib/data/public-content";

type PageProps = { params: Promise<{ slug: string }> };

function displayEditorialText(text: string) {
  return text.replace(/\s*\[S\d+(?:,\s*S\d+)*\]/g, "");
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const story = await getStory(slug);
  if (!story) return { title: "Story not found | Who’s Who Pakistan", robots: { index: false, follow: false } };
  return {
    title: `${story.title} | Who’s Who Pakistan`,
    description: story.standfirst,
    ...(demoMode ? { robots: { index: false, follow: false, noarchive: true } } : {}),
  };
}

export default function Page({ params }: PageProps) {
  return <Suspense fallback={<div className="page-content container">Loading story…</div>}><Article params={params} /></Suspense>;
}

async function Article({ params }: PageProps) {
  const { slug } = await params;
  const story = await getStory(slug);
  if (!story) notFound();

  const [person, contextSources, allStories] = await Promise.all([
    getPerson(story.relatedPersonSlug),
    getContextSources(story.sources),
    getPublishedStories(),
  ]);
  const relatedStories = person
    ? allStories.filter((item) => item.slug !== story.slug && person.relatedStories.includes(item.slug)).slice(0, 2)
    : allStories.filter((item) => item.slug !== story.slug).slice(0, 2);
  const isResearchDraft = story.dataStatus === "researched_editorial_draft";

  return (
    <PublicPage kicker={story.category} title={story.title} intro={story.standfirst} contentClassName={isResearchDraft ? "sattar-story-content" : undefined} editorialHero={isResearchDraft ? <section className="sattar-story-masthead" aria-labelledby="sattar-story-title">
      <div className="sattar-story-copy">
        <p className="eyebrow">BUSINESS &amp; ENTERPRISE</p>
        <h1 id="sattar-story-title">The Visionary Behind <em>Pakistan’s Poultry Revolution</em></h1>
        <p>{story.standfirst}</p>
        <div className="sattar-story-byline">WHO’S WHO PAKISTAN</div>
      </div>
      <figure className="sattar-story-image">
        <div className="sattar-story-art"><Image src={story.image} alt="Editorial cover artwork for the Khalil A. Sattar feature" fill priority sizes="(max-width: 900px) 100vw, 50vw"/></div>
      </figure>
    </section> : undefined}>
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link><span aria-hidden="true"> / </span><Link href="/stories">Stories</Link><span aria-hidden="true"> / </span><span aria-current="page">{story.title}</span>
      </nav>
      {!isResearchDraft && <div className="article-meta"><span>{story.category}</span><span aria-hidden="true">·</span><span>{story.readingMinutes} min read</span><span className="article-demo-label">{story.dataStatus === "fictional_editorial_demo" ? "Concept preview · fictional editorial example" : "Editorial feature"}</span></div>}
      {!isResearchDraft && <figure className="article-cover">
        <Image src={story.image} alt={`${story.dataStatus === "fictional_editorial_demo" ? "Concept cover illustration" : "Cover image"} for “${story.title}”`} fill priority sizes="(max-width: 760px) 100vw, 1280px" />
        {story.dataStatus === "fictional_editorial_demo" && <figcaption>Original concept artwork for this illustrative article</figcaption>}
      </figure>}
      <article className={`article-body${isResearchDraft ? " sattar-article-body" : ""}`}>
        {!isResearchDraft && <p className="article-dek">{story.standfirst}</p>}
        {story.sections ? story.sections.map((section, sectionIndex) => <section className="sattar-story-chapter" key={section.heading}><p className="eyebrow">CHAPTER {String(sectionIndex + 1).padStart(2, "0")}</p><h2>{section.heading}</h2>{section.paragraphs.map((paragraph, index) => <p key={`${section.heading}-${index}`}>{isResearchDraft ? displayEditorialText(paragraph) : paragraph}</p>)}</section>) : story.body.map((paragraph, index) => <p key={`${story.slug}-paragraph-${index}`}>{isResearchDraft ? displayEditorialText(paragraph) : paragraph}</p>)}
        <p className="article-byline">{story.author}{isResearchDraft && <><span>·</span></>}{story.dataStatus === "fictional_editorial_demo" && <><span>·</span> Concept preview; not a real interview or verified account.</>}</p>
      </article>

      {!isResearchDraft && contextSources.length > 0 && <aside className="context-references">
        <p className="eyebrow">CONTEXT REFERENCES</p>
        <h2>Background reading</h2>
        <p>{isResearchDraft ? "Selected references support the reported details in this editorial draft. Interview statements are attributed, institutional work is distinguished from individual contributions, and the 2016 award is presented as a historical record." : "These references provide context about the professional field. They do not verify the fictional person, career, projects, or achievements described in this concept article."}</p>
        <ul>{contextSources.map((source) => <li key={source.id}>
          {source.url ? <a href={source.url} target="_blank" rel="noreferrer">{source.title}<span aria-hidden="true"> ↗</span></a> : <span>{source.title}</span>}
          <small>{source.publisher}</small>
        </li>)}</ul>
      </aside>}

      {person && <section className="article-related-person">
        <div><p className="eyebrow">{person.dataStatus === "fictional_editorial_demo" ? "FICTIONAL PROFILE" : isResearchDraft ? "RELATED EDITORIAL PROFILE" : "RELATED PROFILE"}</p><h2>Explore the {person.dataStatus === "fictional_editorial_demo" ? "illustrative " : ""}professional journey</h2>{person.dataStatus === "fictional_editorial_demo" && <p>This person and the biography are invented for the concept preview.</p>}{isResearchDraft && <p>This source-backed draft is shown only in the no-indexed preview while editorial and image-rights review is pending.</p>}</div>
        <PersonCard person={person} />
      </section>}

      {relatedStories.length > 0 && <section className="related-stories">
        <div className="section-head"><div><p className="eyebrow">MORE FROM THE JOURNAL</p><h2>Related stories</h2></div><Link className="inline-link" href="/stories">All stories →</Link></div>
        <div className="story-grid">{relatedStories.map((related) => <StoryCard key={related.slug} story={related} />)}</div>
      </section>}
    </PublicPage>
  );
}

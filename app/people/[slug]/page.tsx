import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { StoryCard } from "@/components/content-cards";
import { PublicPage } from "@/components/public-page";
import { demoMode, getPerson, getPublishedStories } from "@/lib/data/public-content";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const person = await getPerson(slug);
  if (!person) return { title: "Profile not found | Who’s Who Pakistan", robots: { index: false, follow: false } };
  return {
    title: `${person.name} | Who’s Who Pakistan`,
    description: person.metaDescription,
    ...(demoMode ? { robots: { index: false, follow: false, noarchive: true } } : {}),
  };
}

export default function Page({ params }: PageProps) {
  return <Suspense fallback={<div className="page-content container">Loading profile…</div>}><Profile params={params} /></Suspense>;
}

async function Profile({ params }: PageProps) {
  const { slug } = await params;
  const person = await getPerson(slug);
  if (!person) notFound();

  const stories = (await getPublishedStories()).filter((story) => story.relatedPersonSlug === person.slug || person.relatedStories.includes(story.slug));
  const focus = person.facts.find((fact) => fact.label.toLocaleLowerCase() === "focus")?.value.split(",").map((item) => item.trim()) ?? [];

  return (
    <PublicPage kicker={person.eyebrow || person.profession} title={person.name} intro={person.tagline}>
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link><span aria-hidden="true"> / </span><Link href="/people">Explore People</Link><span aria-hidden="true"> / </span><Link href={`/people?sector=${encodeURIComponent(person.profession)}`}>{person.profession}</Link><span aria-hidden="true"> / </span><span aria-current="page">{person.name}</span>
      </nav>
      <div className="profile-layout">
        <aside className="profile-sidebar" aria-label={`${person.name} profile details`}>
          <figure className="profile-portrait">
            <Image src={person.portrait} alt={person.dataStatus === "fictional_editorial_demo" ? `Illustrative portrait for ${person.name}` : `Portrait of ${person.name}`} fill priority sizes="(max-width: 760px) 100vw, 34vw" />
            {person.dataStatus === "fictional_editorial_demo" && <figcaption>Illustrative portrait · concept preview</figcaption>}
          </figure>
          <dl className="profile-facts">
            <div><dt>Location</dt><dd>{person.location}</dd></div>
            <div><dt>Professional field</dt><dd>{person.profession}</dd></div>
            {focus.length > 0 && <div><dt>Areas of work</dt><dd><ul>{focus.map((item) => <li key={item}>{item}</li>)}</ul></dd></div>}
          </dl>
          {person.dataStatus === "fictional_editorial_demo" && <p className="profile-disclosure">This is an entirely fictional demonstration profile and portrait. It does not represent an actual member or recognition decision.</p>}
        </aside>

        <article className="profile-content">
          <section className="profile-section profile-overview">
            <p className="eyebrow">PROFESSIONAL OVERVIEW</p>
            <h2>{person.role}</h2>
            {person.overview.map((paragraph, index) => <p key={`${person.slug}-overview-${index}`}>{paragraph}</p>)}
          </section>

          {person.career.length > 0 && <section className="profile-section">
            <p className="eyebrow">CAREER JOURNEY</p>
            <h2>A path of practice and progress</h2>
            <ol className="career-timeline">
              {person.career.map((stage) => <li key={`${stage.period}-${stage.title}`}>
                <span className="career-period">{stage.period}</span>
                <div><h3>{stage.title}</h3><p className="career-organization">{stage.organization}{person.dataStatus === "fictional_editorial_demo" && <span> · illustrative setting</span>}</p><p>{stage.description}</p></div>
              </li>)}
            </ol>
          </section>}

          {person.education.length > 0 && <section className="profile-section">
            <p className="eyebrow">EDUCATION & BACKGROUND</p>
            <h2>Learning behind the work</h2>
            <ul className="education-list">{person.education.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>}

          {person.contributions.length > 0 && <section className="profile-section">
            <p className="eyebrow">CONTRIBUTIONS</p>
            <h2>Areas of professional focus</h2>
            <div className="contribution-grid">{person.contributions.map((item, index) => <article key={item.title}><span>0{index + 1}</span><h3>{item.title}</h3><p>{item.description}</p></article>)}</div>
          </section>}

          {person.quote && <blockquote className="profile-quote"><p>“{person.quote}”</p>{person.dataStatus === "fictional_editorial_demo" && <cite>Illustrative statement · fictional example</cite>}</blockquote>}
        </article>
      </div>

      {stories.length > 0 && <section className="related-stories profile-related">
        <div className="section-head"><div><p className="eyebrow">EDITORIAL CONNECTIONS</p><h2>Related stories</h2></div><p>These fictional features are linked for demonstration; they do not verify this illustrative profile.</p></div>
        <div className="story-grid">{stories.map((story) => <StoryCard key={story.slug} story={story} />)}</div>
      </section>}
      <div className="profile-return"><Link className="inline-link" href="/people">← Back to all people</Link><Link className="inline-link" href="/stories">Explore stories →</Link></div>
    </PublicPage>
  );
}

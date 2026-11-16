import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { StoryCard } from "@/components/content-cards";
import { PublicPage } from "@/components/public-page";
import { demoMode, getPerson, getPublishedStories } from "@/lib/data/public-content";

type PageProps = { params: Promise<{ slug: string }> };

function displayEditorialText(text: string) {
  return text.replace(/\s*\[S\d+(?:,\s*S\d+)*\]/g, "");
}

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

  const isResearchDraft = person.dataStatus === "researched_editorial_draft";
  const allStories = await getPublishedStories();
  const stories = allStories.filter((story) => story.relatedPersonSlug === person.slug || person.relatedStories.includes(story.slug));
  const focus = person.facts.find((fact) => fact.label.toLocaleLowerCase() === "focus")?.value.split(",").map((item) => item.trim()) ?? [];

  return (
    <PublicPage kicker={person.eyebrow || person.profession} title={person.name} intro={person.tagline} editorialHero={isResearchDraft ? <section className="sattar-profile-hero" aria-labelledby="sattar-profile-title">
      <div className="sattar-profile-hero-inner">
        <figure className="sattar-profile-portrait-wrap">
          <Image className="sattar-profile-portrait" src={person.portrait} alt="Archival portrait of Khalil A. Sattar supplied in the editorial research pack" fill priority sizes="(max-width: 760px) 100vw, 42vw" />
        </figure>
        <div className="sattar-profile-heading">
          <p className="eyebrow">BUSINESS &amp; ENTERPRISE <span aria-hidden="true">·</span></p>
          <h1 id="sattar-profile-title">Khalil A. <em>Sattar</em></h1>
          <p className="sattar-profile-deck">The Visionary Behind Pakistan’s Poultry Revolution</p>
          <p className="sattar-profile-role">Founder and Chief Executive · K&amp;N’s</p>
          <p className="sattar-profile-intro">An enterprise that began with a 1,000-chick poultry farm in 1964 and grew across Pakistan’s poultry value chain.</p>
          <div className="sattar-profile-fact"><strong>1964</strong><p>K&amp;N’s company history records January 1964 as the formal beginning of the enterprise.<a href="https://kandns.pk/history" target="_blank" rel="noreferrer">Company history <span aria-hidden="true">↗</span></a></p></div>
          <div className="sattar-profile-actions"><Link className="button" href={`/stories/${person.relatedStories[0]}`}>Read the feature <span aria-hidden="true">→</span></Link></div>
          <p className="sattar-editorial-note"></p>
        </div>
      </div>
    </section> : undefined}>
      {!isResearchDraft && <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link><span aria-hidden="true"> / </span><Link href="/people">Explore People</Link><span aria-hidden="true"> / </span><Link href={`/people?sector=${encodeURIComponent(person.profession)}`}>{person.profession}</Link><span aria-hidden="true"> / </span><span aria-current="page">{person.name}</span>
      </nav>}
      <div
        className={`profile-layout${isResearchDraft ? " sattar-profile-layout" : ""}`}
        style={isResearchDraft ? { gridTemplateColumns: "minmax(0, 1fr)", width: "100%", maxWidth: 980, marginInline: "auto" } : undefined}
      >
        {!isResearchDraft && <aside className="profile-sidebar" aria-label={`${person.name} profile details`}>
          <figure className="profile-portrait">
            <Image src={person.portrait} alt={isResearchDraft ? "Archival portrait of Khalil A. Sattar" : person.dataStatus === "fictional_editorial_demo" ? `Illustrative portrait for ${person.name}` : `Portrait of ${person.name}`} fill priority sizes="(max-width: 760px) 100vw, 34vw" />
            <figcaption>{isResearchDraft ? "Archival portrait · rights review pending" : person.dataStatus === "fictional_editorial_demo" ? "Illustrative portrait · concept preview" : "Portrait"}</figcaption>
          </figure>
          <dl className="profile-facts">
            <div><dt>Location</dt><dd>{person.location}</dd></div>
            <div><dt>Professional field</dt><dd>{person.profession}</dd></div>
            {focus.length > 0 && <div><dt>Areas of work</dt><dd><ul>{focus.map((item) => <li key={item}>{item}</li>)}</ul></dd></div>}
          </dl>
          {person.dataStatus === "fictional_editorial_demo" && <p className="profile-disclosure">This is an entirely fictional demonstration profile and portrait. It does not represent an actual member or recognition decision.</p>}
        </aside>}

        <article className={`profile-content${isResearchDraft ? " sattar-profile-content" : ""}`}>
          <section className="profile-section profile-overview" id="career">
            <p className="eyebrow">PROFESSIONAL OVERVIEW</p>
            <h2>{isResearchDraft ? "Building an integrated poultry enterprise" : person.role}</h2>
            {person.overview.map((paragraph, index) => <p className={isResearchDraft && index === 0 ? "overview-lede" : undefined} key={`${person.slug}-overview-${index}`}>{isResearchDraft ? displayEditorialText(paragraph) : paragraph}</p>)}
          </section>

          {!isResearchDraft && person.career.length > 0 && <section className="profile-section">
            <p className="eyebrow">CAREER JOURNEY</p>
            <h2>A path of practice and progress</h2>
            <ol className="career-timeline">
              {person.career.map((stage) => <li key={`${stage.period}-${stage.title}`}>
                <span className="career-period">{stage.period}</span>
                <div><h3>{stage.title}</h3><p className="career-organization">{stage.organization}{person.dataStatus === "fictional_editorial_demo" && <span> · illustrative setting</span>}</p><p>{isResearchDraft ? displayEditorialText(stage.description) : stage.description}</p></div>
              </li>)}
            </ol>
          </section>}

          {!isResearchDraft && person.education.length > 0 && <section className="profile-section">
            <p className="eyebrow">EDUCATION & BACKGROUND</p>
            <h2>Learning behind the work</h2>
            <ul className="education-list">{person.education.map((item) => <li key={item}>{isResearchDraft ? displayEditorialText(item) : item}</li>)}</ul>
          </section>}

          {!isResearchDraft && person.contributions.length > 0 && <section className="profile-section">
            <p className="eyebrow">CONTRIBUTIONS</p>
            <h2>Areas of professional focus</h2>
            <div className="contribution-grid">{person.contributions.map((item, index) => <article key={item.title}><span>0{index + 1}</span><h3>{item.title}</h3><p>{isResearchDraft ? displayEditorialText(item.description) : item.description}</p></article>)}</div>
          </section>}

          {person.archivalRecognition && <section className="profile-section sattar-recognition-record" aria-labelledby="historical-recognition-title">
            <p className="eyebrow">ARCHIVAL RECOGNITION · {person.archivalRecognition.year}</p>
            <h2 id="historical-recognition-title">A historical distinction, carefully attributed.</h2>
            <p>{person.archivalRecognition.context}</p>
            <p className="sattar-attribution">{person.archivalRecognition.attribution}</p>
            {person.archiveImage && <figure className="sattar-award-archive"><Image src={person.archiveImage} alt="Award-presentation photograph supplied for historical review" fill loading="eager" sizes="(max-width: 760px) 100vw, 700px"/></figure>}
            <a className="sattar-text-link" href="https://www.brecorder.com/news/4409532" target="_blank" rel="noreferrer">Read contemporary reporting <span aria-hidden="true">↗</span></a>
          </section>}
          {person.quote && <blockquote className="profile-quote"><p>“{person.quote}”</p>{person.dataStatus === "fictional_editorial_demo" && <cite>Illustrative statement · fictional example</cite>}</blockquote>}
        </article>
      </div>

      {stories.length > 0 && <section className="related-stories profile-related">
        <div className="section-head"><div><p className="eyebrow">EDITORIAL CONNECTIONS</p><h2>Related stories</h2></div><p>{isResearchDraft ? "" : "These fictional features are linked for demonstration; they do not verify this illustrative profile."}</p></div>
        <div className="story-grid">{stories.map((story) => <StoryCard key={story.slug} story={story} />)}</div>
      </section>}
      <div className="profile-return"><Link className="inline-link" href="/people">← Back to all people</Link><Link className="inline-link" href="/stories">Explore stories →</Link></div>
    </PublicPage>
  );
}

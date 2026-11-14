import Image from "next/image";
import Link from "next/link";

function EditorialIcon({ type }: { type: "book" | "laurel" | "record" }) {
  if (type === "book") return <svg viewBox="0 0 36 36" fill="none" aria-hidden="true"><path d="M4.5 7.5c5.2-2 9.8-1.1 13.5 2.1v19c-3.7-3.2-8.3-4.1-13.5-2.1v-19Zm27 0c-5.2-2-9.8-1.1-13.5 2.1v19c3.7-3.2 8.3-4.1 13.5-2.1v-19Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/><path d="M8 12c2.6-.6 5.1-.2 7.5 1.2M8 16c2.6-.6 5.1-.2 7.5 1.2m12.5-5.2c-2.6-.6-5.1-.2-7.5 1.2m7.5 2.8c-2.6-.6-5.1-.2-7.5 1.2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>;
  if (type === "laurel") return <svg viewBox="0 0 36 36" fill="none" aria-hidden="true"><path d="M9.6 28.7C4 22.2 4.5 14 8.2 8.1c2.5 1.6 4.3 4 4.8 6.8M26.4 28.7C32 22.2 31.5 14 27.8 8.1c-2.5 1.6-4.3 4-4.8 6.8M11 25.7l-5.1-.6m6.5-5.1-5.2-1.8m8.1-1.1-3.5-4m13.2 12.6 5.1-.6m-6.5-5.1 5.2-1.8m-8.1-1.1 3.5-4M12 30.5h12" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>;
  return <svg viewBox="0 0 36 36" fill="none" aria-hidden="true"><path d="m18 4 13 7-13 7-13-7 13-7Zm-13 14 13 7 13-7M5 25l13 7 13-7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}

export function HomeHero() {
  return (
    <section className="hero" aria-labelledby="home-hero-title">
      <div className="hero-inner">
        <div className="hero-copy">
          <p className="hero-eyebrow">
            <span className="hero-eyebrow-brand">WHO’S WHO PAKISTAN</span>
            <span className="hero-eyebrow-rule" aria-hidden="true" />
            <span className="hero-eyebrow-descriptor">A PROFESSIONAL ENCYCLOPEDIA</span>
          </p>
          <h1 id="home-hero-title">
            <span>Documenting</span>
            <span>achievement.</span>
            <span className="hero-red">Recognizing</span>
            <span className="hero-red">contribution.</span>
          </h1>
          <p className="hero-lede">A considered record of professional journeys, accomplishments and contributions across the many fields shaping Pakistan.</p>
          <div className="hero-actions">
            <Link className="button" href="/people">Explore People <span aria-hidden="true">→</span></Link>
            <Link className="hero-secondary" href="/how-it-works">How consideration works <span aria-hidden="true">→</span></Link>
          </div>
        </div>
        <div className="hero-art" aria-label="Who's Who Pakistan encyclopedia concept artwork with Minar-e-Pakistan and a red ribbon">
          <Image
            className="hero-art-image"
            src="/images/hero/hero-book-ribbon.webp"
            alt="Concept artwork of the Who’s Who Pakistan encyclopedia on a marble pedestal, with Minar-e-Pakistan and a flowing red ribbon"
            width={912}
            height={781}
            priority
            sizes="(max-width: 900px) 100vw, 64vw"
          />
        </div>
        <ul className="hero-highlights" aria-label="Publication themes">
          <li><EditorialIcon type="book"/><span>Professional<br/>Journeys</span></li>
          <li><EditorialIcon type="laurel"/><span>Notable<br/>Contributions</span></li>
          <li><EditorialIcon type="record"/><span>A Public<br/>Record</span></li>
        </ul>
      </div>
    </section>
  );
}

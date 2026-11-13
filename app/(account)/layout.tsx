import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";

export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <div className="account-shell">
      <div className="preview-strip">Member &amp; Admin Portal</div>
      <header className="account-header">
        <Link className="wordmark" href="/" aria-label="Who’s Who Pakistan home">
          <span>WHO’S WHO</span><small>PAKISTAN</small>
        </Link>
        <Link className="account-back" href="/">
          Back to public website <span aria-hidden="true">↗</span>
        </Link>
      </header>
      <main className="account-main">
        <div className="account-stage">
          <div className="account-form-column">{children}</div>
          <aside className="account-visual" aria-label="About Who’s Who Pakistan">
            <div className="account-artwork">
              <Image
                src="/images/publication/whoswho-publication-concept.webp"
                alt="Concept artwork for a Who’s Who Pakistan encyclopedia publication"
                fill
                priority
                sizes="(max-width: 800px) 100vw, 46vw"
              />
            </div>
            <div className="account-visual-caption">
              <span>WHO’S WHO PAKISTAN</span>
              <h2>A considered record of professional contribution.</h2>
              <p>Professional journeys, achievements and stories, presented with care and context.</p>
              <small>Publication concept artwork</small>
            </div>
          </aside>
        </div>
      </main>
      <footer className="account-footer">
        <span>WHO’S WHO PAKISTAN</span><span>Member portal · Secure account access</span>
      </footer>
    </div>
  );
}

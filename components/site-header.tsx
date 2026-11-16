import Image from "next/image";
import Link from "next/link";

export function SiteHeader({ variant = "default" }: { variant?: "default" | "home" }) {
  const links=[{label:"Explore People",href:"/people"},{label:"Professions",href:"/professions"},{label:"Recognition",href:"/recognition"},{label:"Stories",href:"/stories"},{label:"About",href:"/about"}];
  const consideration={label:"How to Be Considered",href:"/how-it-works"};
  const account={label:"Member Sign In",href:"/login"};
  if (variant === "default") {
    return <header className="site-header" id="top">
      <Link className="wordmark" href="/" aria-label="Who's Who Pakistan, home"><span>WHO’S WHO</span><small>PAKISTAN</small></Link>
      <nav aria-label="Main navigation">{[...links, account].map(item=><Link key={item.href} href={item.href}>{item.label}</Link>)}<Link className="nav-cta" href={consideration.href}>{consideration.label} <span aria-hidden="true">↗</span></Link></nav>
      <details className="mobile-nav"><summary aria-label="Open navigation menu"><span></span><span></span></summary><nav aria-label="Mobile navigation">{[...links, account].map(item=><Link key={item.href} href={item.href}>{item.label}</Link>)}<Link href={consideration.href}>{consideration.label}</Link></nav></details>
    </header>;
  }

  return <header className="site-header home-site-header" id="top">
    <div className="home-header-inner">
      <Link className="site-brand" href="/" aria-label="Who's Who Pakistan, home">
        <Image className="site-emblem" src="/brand/whoswho-header-emblem.png" alt="" width={138} height={144} priority />
        <span className="site-brand-divider" aria-hidden="true" />
        <span className="wordmark"><span>WHO’S WHO</span><small>PAKISTAN</small></span>
      </Link>
      <nav className="site-primary-nav" aria-label="Main navigation">
        {links.map(item=><Link key={item.href} href={item.href}>{item.label}</Link>)}
        <Link className="nav-cta" href={consideration.href}>{consideration.label}<span aria-hidden="true">→</span></Link>
      </nav>
      <details className="mobile-nav">
        <summary aria-label="Open navigation menu"><span></span><span></span></summary>
        <nav aria-label="Mobile navigation">
          {links.map(item=><Link key={item.href} href={item.href}>{item.label}</Link>)}
          <Link href={account.href}>{account.label}</Link>
          <Link className="mobile-nav-cta" href={consideration.href}>{consideration.label}<span aria-hidden="true">→</span></Link>
        </nav>
      </details>
    </div>
  </header>;
}

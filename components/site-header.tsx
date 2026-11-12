import Link from "next/link";
import {demoMode} from "@/lib/data/public-content";

export function SiteHeader() {
  const links=[{label:"Explore People",href:"/people"},{label:"Professions",href:"/professions"},{label:"Recognition",href:"/recognition"},{label:"Stories",href:"/stories"},{label:"About",href:"/about"},{label:"Member Sign In",href:"/login"}];
  return <><div className="preview-strip">{demoMode?"Website Concept Preview · Sample Content":"Who’s Who Pakistan"}</div><header className="site-header" id="top"><Link className="wordmark" href="/" aria-label="Who's Who Pakistan, home"><span>WHO’S WHO</span><small>PAKISTAN</small></Link><nav aria-label="Main navigation">{links.map(item=><Link key={item.href} href={item.href}>{item.label}</Link>)}<Link className="nav-cta" href="/how-it-works">How to Be Considered <span aria-hidden="true">↗</span></Link></nav><details className="mobile-nav"><summary aria-label="Open navigation menu"><span></span><span></span></summary><nav aria-label="Mobile navigation">{links.map(item=><Link key={item.href} href={item.href}>{item.label}</Link>)}<Link href="/how-it-works">How to Be Considered</Link></nav></details></header></>;
}

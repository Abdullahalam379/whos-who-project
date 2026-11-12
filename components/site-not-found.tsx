import Link from "next/link";
export function SiteNotFound(){return <main className="not-found container"><p className="eyebrow">404 · PAGE NOT FOUND</p><h1>This page isn’t in the record.</h1><p>The page may have moved, or its address may be incorrect.</p><div><Link className="button" href="/">Return home</Link> <Link className="notfound-link" href="/people">Explore people →</Link></div></main>}

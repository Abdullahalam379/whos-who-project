"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { PersonCard } from "@/components/content-cards";
import type { Person } from "@/lib/data/types";

const toSlug = (value: string) => value.toLocaleLowerCase().replaceAll(" & ", "-").replaceAll(" ", "-");

export function Directory({ people, categories }: { people: Person[]; categories: string[] }) {
  const params = useSearchParams();
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [category, setCategory] = useState(toSlug(params.get("sector") ?? ""));
  const found = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    return people.filter((person) => {
      const matchesCategory = !category || person.professionSlug === category;
      const searchable = [
        person.name,
        person.profession,
        person.role,
        person.location,
        person.tagline,
        ...person.overview,
        ...person.contributions.map((contribution) => `${contribution.title} ${contribution.description}`),
      ].join(" ").toLocaleLowerCase();
      return matchesCategory && (!normalizedQuery || searchable.includes(normalizedQuery));
    });
  }, [people, query, category]);

  return (
    <>
      <div className="directory-controls">
        <label>
          Search people
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Name, field, city or contribution" />
        </label>
        <label>
          Professional field
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="">All fields</option>
            {categories.map((name) => <option key={name} value={people.find((person) => person.profession === name)?.professionSlug ?? toSlug(name)}>{name}</option>)}
          </select>
        </label>
      </div>
      <p className="result-count" aria-live="polite">Showing {found.length} of {people.length} concept profiles</p>
      {found.length ? (
        <div className="feature-grid">
          {found.map((person) => <PersonCard key={person.slug} person={person} />)}
        </div>
      ) : (
        <section className="empty-state" aria-live="polite">
          <span className="empty-rule" />
          <span className="eyebrow">NO MATCHES</span>
          <h2>{people.length ? "No profiles match those filters." : "The directory is being prepared."}</h2>
          <p>{people.length ? "Try another name, contribution or professional field." : "Approved and consented profiles will appear here when ready for publication."}</p>
          {(query || category) && <button className="button" type="button" onClick={() => { setQuery(""); setCategory(""); }}>Clear filters</button>}
        </section>
      )}
      {people.length > 0 && <p className="directory-preview-note">Concept preview: fictional personas are demonstrations only. Khalil A. Sattar is a source-backed editorial draft and is not yet approved for publication. No fictional identity or historical record shown here represents a current Who’s Who recognition decision.</p>}
    </>
  );
}

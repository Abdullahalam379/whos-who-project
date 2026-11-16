import Image from "next/image";
import Link from "next/link";
import type { Person, Story } from "@/lib/data/types";

export function PersonCard({ person }: { person: Person }) {
  const isConcept = person.dataStatus === "fictional_editorial_demo";
  const isEditorialDraft = person.dataStatus === "researched_editorial_draft";
  return (
    <Link className="person-card" href={`/people/${person.slug}`}>
      <div className="person-card-image">
        <Image
          src={person.portrait}
          alt={isConcept ? `Illustrative portrait for ${person.name}` : isEditorialDraft ? `Archival portrait of ${person.name}` : `Portrait of ${person.name}`}
          fill
          loading={isEditorialDraft ? "eager" : "lazy"}
          sizes="(max-width: 680px) 100vw, (max-width: 1000px) 50vw, 33vw"
          className="editorial-portrait"
        />
      </div>
      <div className="person-card-copy">
        <span className="card-kicker">{isConcept ? "CONCEPT PROFILE" : isEditorialDraft ? "EDITORIAL DRAFT · PREVIEW" : "PROFESSIONAL PROFILE"} <span aria-hidden="true">·</span> {person.profession}</span>
        <h3>{person.name}</h3>
        <p className="person-card-role">{person.role}</p>
        <p className="person-card-location">{person.city}, Pakistan</p>
        <span className="card-arrow">Explore profile <span aria-hidden="true">→</span></span>
      </div>
    </Link>
  );
}

export function StoryCard({ story }: { story: Story }) {
  const isConcept = story.dataStatus === "fictional_editorial_demo";
  const isEditorialDraft = story.dataStatus === "researched_editorial_draft";
  return (
    <Link className="story-card" href={`/stories/${story.slug}`}>
      <div className={`story-art${isEditorialDraft ? " story-art-archive" : ""}`}>
        <Image
          src={story.image}
          alt={`${isConcept ? "Concept cover illustration" : isEditorialDraft ? "Archival portrait" : "Cover illustration"} for “${story.title}”`}
          fill
          loading={isEditorialDraft ? "eager" : "lazy"}
          sizes="(max-width: 680px) 100vw, (max-width: 1000px) 50vw, 33vw"
          className="story-cover"
        />
        {(isConcept || isEditorialDraft) && <span className="story-cover-label">{isConcept ? "EDITORIAL CONCEPT" : "EDITORIAL DRAFT · ARCHIVAL IMAGE"}</span>}
      </div>
      <div className="story-copy">
        <span className="card-kicker">{isEditorialDraft ? "RESEARCH DRAFT · " : ""}{story.category} <span aria-hidden="true">·</span> {story.readingMinutes} min read</span>
        <h3>{story.title}</h3>
        <p>{story.standfirst}</p>
        <span className="card-arrow">Read story <span aria-hidden="true">→</span></span>
      </div>
    </Link>
  );
}

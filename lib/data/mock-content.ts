// Fictional people, biographies, editorial copy, and portraits for explicitly enabled preview mode only.
import profileRecords from "@/content/demo/profiles.json";
import storyRecords from "@/content/demo/stories.json";
import sourceRecords from "@/content/demo/source-index.json";
import khalilProfile from "@/content/demo/khalil-sattar-profile.json";
import khalilStory from "@/content/demo/khalil-sattar-story.json";
import type { ContextSource, Person, Story } from "./types";

const adaptedPeople: Person[] = profileRecords.map((record) => ({
  ...record,
  profession: record.category,
  professionSlug: record.categorySlug,
  location: `${record.city}, ${record.country}`,
  bio: record.overview.join("\n\n"),
  isVerified: false as const,
  isApproved: false as const,
  recognitionLabels: [],
}));

// A source-backed editorial draft replaces only the Amara Qadir demo fixture.
// It remains isolated in Demo Mode and is not a production/publication record.
const researchedKhalilProfile: Person = {
  ...khalilProfile,
  bio: khalilProfile.overview.join("\n\n"),
};
export const demoPeople: Person[] = adaptedPeople.map((person) => {
  if (person.slug === "amara-qadir") return researchedKhalilProfile;
  // Farah’s demo record previously linked to the Amara-only feature. Remove
  // that now-replaced relationship instead of attaching it to Khalil.
  if (person.relatedStories.includes("a-better-way-to-make-things")) {
    return { ...person, relatedStories: person.relatedStories.filter((slug) => slug !== "a-better-way-to-make-things") };
  }
  return person;
});

const adaptedStories: Story[] = storyRecords.map((record) => ({
  ...record,
  standfirst: record.dek,
  isApproved: false as const,
}));

export const demoStories: Story[] = adaptedStories.map((story) =>
  story.slug === "a-better-way-to-make-things"
    ? { ...(khalilStory as Story), standfirst: khalilStory.dek }
    : story,
);

export const demoContextSources: ContextSource[] = sourceRecords;

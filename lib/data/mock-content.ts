// Fictional people, biographies, editorial copy, and portraits for explicitly enabled preview mode only.
import profileRecords from "@/content/demo/profiles.json";
import storyRecords from "@/content/demo/stories.json";
import sourceRecords from "@/content/demo/source-index.json";
import type { ContextSource, Person, Story } from "./types";

export const demoPeople: Person[] = profileRecords.map((record) => ({
  ...record,
  profession: record.category,
  professionSlug: record.categorySlug,
  location: `${record.city}, ${record.country}`,
  bio: record.overview.join("\n\n"),
  isVerified: false as const,
  isApproved: false as const,
  recognitionLabels: [],
}));

export const demoStories: Story[] = storyRecords.map((record) => ({
  ...record,
  standfirst: record.dek,
  isApproved: false as const,
}));

export const demoContextSources: ContextSource[] = sourceRecords;

export type CareerStage = {
  period: string;
  title: string;
  organization: string;
  description: string;
};

export type Contribution = {
  title: string;
  description: string;
};

export type ContextSource = {
  id: string;
  title: string;
  publisher: string;
  url: string | null;
  notes: string;
};

export type Person = {
  slug: string;
  name: string;
  profession: string;
  professionSlug: string;
  city: string;
  country: string;
  location: string;
  role: string;
  eyebrow: string;
  tagline: string;
  overview: string[];
  bio: string;
  education: string[];
  career: CareerStage[];
  contributions: Contribution[];
  quote: string;
  relatedStories: string[];
  researchSourceIds: string[];
  portrait: string;
  thumbnail: string;
  dataStatus: string;
  isVerified: boolean;
  isApproved: boolean;
  recognitionLabels: string[];
  displayStatus: string;
  metaDescription: string;
  facts: { label: string; value: string }[];
  archivalRecognition?: { title: string; year: string; context: string; attribution: string };
  archiveImage?: string;
};

export type Story = {
  slug: string;
  title: string;
  subject: string;
  category: string;
  readingMinutes: number;
  standfirst: string;
  dek: string;
  sources: string[];
  body: string[];
  image: string;
  author: string;
  relatedPersonSlug: string;
  coverFileId?: string;
  dataStatus: string;
  isApproved: boolean;
  displayStatus: string;
  sections?: { heading: string; paragraphs: string[] }[];
};

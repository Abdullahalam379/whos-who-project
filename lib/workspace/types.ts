export type PortfolioKind = "career" | "education" | "achievement" | "contribution";
export type ApplicationStatus = "draft" | "submitted" | "in_review" | "needs_information" | "approved" | "declined";
export type WorkspaceItem = { id: string; kind: PortfolioKind; title: string; organization?: string | null; period?: string | null; description: string; };
export type ApplicationEvent = { id: string; kind: string; note: string | null; createdAt: number; actorName: string; };
export type WorkspaceMessage = { id: string; body: string; kind: string; createdAt: number; senderId: string; senderName: string; recipientId: string; };

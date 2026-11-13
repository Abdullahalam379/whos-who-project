import type { ReactNode } from "react";

const paths: Record<string, ReactNode> = {
  overview: <><rect x="3.5" y="3.5" width="7" height="7" rx="1"/><rect x="13.5" y="3.5" width="7" height="7" rx="1"/><rect x="3.5" y="13.5" width="7" height="7" rx="1"/><rect x="13.5" y="13.5" width="7" height="7" rx="1"/></>,
  person: <><circle cx="12" cy="8" r="3.3"/><path d="M5 20v-1.2a7 7 0 0 1 14 0V20"/></>,
  portfolio: <><path d="M4 7.5h16v12H4z"/><path d="M8 7.5V5h8v2.5M4 12h16M10 12v2h4v-2"/></>,
  application: <><path d="M7 3.8h7l4 4V20H7z"/><path d="M14 4v4h4M9.5 12h6M9.5 15.5h6"/></>,
  stories: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z"/><path d="M4 5.5V22M8.5 7h7M8.5 10.5h7"/></>,
  messages: <><path d="M4 5h16v12H9l-5 4z"/><path d="M8 9h8M8 12.5h5"/></>,
  settings: <><circle cx="12" cy="12" r="3"/><path d="m19.3 13.5 1.2.9-1.3 2.3-1.4-.5a7 7 0 0 1-1.6.9l-.2 1.5h-2.7l-.3-1.5a7 7 0 0 1-1.6-.9l-1.4.5-1.3-2.3 1.2-.9a7 7 0 0 1 0-1.9l-1.2-.9L8 8.4l1.4.5a7 7 0 0 1 1.6-.9l.3-1.5H14l.3 1.5a7 7 0 0 1 1.6.9l1.4-.5 1.3 2.3-1.2.9a7 7 0 0 1-.1 1.9Z"/></>,
  people: <><circle cx="9" cy="8" r="3"/><path d="M3 20v-1a6 6 0 0 1 12 0v1M16 5.5a3 3 0 0 1 0 5.8M18 14a5 5 0 0 1 3 4.5V20"/></>,
  arrow: <><path d="M4 12h15M13 5l7 7-7 7"/></>,
  check: <path d="m5 12.5 4.3 4.3L19.5 6.8"/>,
  file: <><path d="M5 4h14v16H5z"/><path d="M8 8h8M8 12h8M8 16h5"/></>,
  clip: <path d="m9 12.5 5.7-5.7a3 3 0 0 1 4.2 4.2l-7.5 7.5a5 5 0 0 1-7.1-7.1l7.5-7.5"/>,
};

export function WorkspaceIcon({ name, size = 19, className = "" }: { name: keyof typeof paths; size?: number; className?: string }) {
  return <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

export function WorkspaceSectionHeading({ eyebrow, title, action }: { eyebrow: string; title: string; action?: ReactNode }) {
  return <div className="workspace-section-heading"><div><p className="eyebrow">{eyebrow}</p><h2>{title}</h2></div>{action}</div>;
}

export function WorkspacePanel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`workspace-panel ${className}`}>{children}</section>;
}

export function StatusBadge({ status, children }: { status: string; children?: ReactNode }) {
  return <span className={`status-chip status-${status}`}>{children ?? status.replaceAll("_", " ")}</span>;
}

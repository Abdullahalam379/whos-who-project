"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { LogoutButton } from "@/components/auth/auth-form";
import { WorkspaceIcon } from "@/components/workspace/workspace-ui";

const memberLinks=[["Overview","/dashboard","overview"],["My Profile","/dashboard/profile","person"],["Professional Portfolio","/dashboard/portfolio","portfolio"],["My Application","/dashboard/application","application"],["Messages & Requests","/dashboard/messages","messages"],["Settings","/dashboard/settings","settings"]] as const;
const adminLinks=[["Overview","/admin","overview"],["Professionals","/admin/professionals","people"],["Applications","/admin/applications","application"],["Public Profiles","/admin/public-profiles","stories"],["Stories & Content","/admin/stories","stories"],["Settings","/admin/settings","settings"]] as const;
export function WorkspaceShell({kind,name,email,children}:{kind:"member"|"admin";name:string;email:string;children:ReactNode}){
 const pathname=usePathname();const links=kind==="admin"?adminLinks:memberLinks;const label=kind==="admin"?"Administrator workspace":"Member workspace";const initials=name.trim().split(/\s+/).slice(0,2).map(part=>part[0]?.toUpperCase()).join("")||"W";
 const activeTitle=links.find(([,href])=>href===pathname)?.[0]||label;
 const renderLinks=(className="")=>links.map(([title,href,icon])=><Link key={href} href={href} className={`workspace-nav-link ${className} ${pathname===href||href!=="/dashboard"&&href!=="/admin"&&pathname.startsWith(href)?"is-active":""}`} aria-current={pathname===href?"page":undefined}><WorkspaceIcon name={icon} size={18}/><span>{title}</span></Link>);
 return <div className={`workspace-shell workspace-${kind}`}><a className="workspace-skip" href="#workspace-main">Skip to workspace content</a>
  <aside className="workspace-sidebar"><Link className="workspace-brand" href="/"><span>WHO’S WHO</span><small>PAKISTAN</small></Link><p className="workspace-role">{label}</p><nav className="workspace-nav-desktop" aria-label={`${kind} navigation`}>{renderLinks()}</nav><details className="workspace-mobile-menu"><summary><span>Menu</span><span aria-hidden="true">☰</span></summary><nav aria-label={`${kind} navigation`}>{renderLinks("workspace-mobile-link")}</nav></details><div className="workspace-sidebar-note"><span className="sidebar-note-rule" aria-hidden="true"/>{kind==="admin"?"Editorial management":"Your professional record"}<strong>Who&apos;s Who Pakistan</strong></div></aside>
  <div className="workspace-main"><header className="workspace-topbar"><div className="workspace-topbar-title"><p className="eyebrow">{kind==="admin"?"EDITORIAL MANAGEMENT":"MEMBER PORTAL"}</p><strong>{activeTitle}</strong></div><div className="workspace-account"><span className="workspace-avatar" aria-hidden="true">{initials}</span><div><strong>{name}</strong><span>{email}</span></div><LogoutButton/></div></header><main id="workspace-main" className="workspace-content">{children}</main><footer className="workspace-footer"><Link href="/">Return to public website <span aria-hidden="true">↗</span></Link><span>Private workspace · Who’s Who Pakistan</span></footer></div>
 </div>
}

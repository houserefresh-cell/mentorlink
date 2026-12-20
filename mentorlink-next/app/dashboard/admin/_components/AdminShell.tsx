"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";

export type IconName = "home" | "inbox" | "alert" | "users" | "parent" | "community" | "calendar" | "activity" | "feedback" | "archive" | "search" | "external" | "menu" | "close" | "arrow" | "check" | "plus";
const paths: Record<IconName, ReactNode> = {
  home: <><rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/></>,
  inbox: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/></>,
  alert: <><path d="M12 3 2.8 19a1.3 1.3 0 0 0 1.1 2h16.2a1.3 1.3 0 0 0 1.1-2L12 3Z"/><path d="M12 9v4m0 4h.01"/></>,
  users: <><circle cx="9" cy="8" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3M16 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v2"/></>,
  parent: <><circle cx="8" cy="7" r="3"/><circle cx="17" cy="12" r="2.5"/><path d="M2 20v-3a6 6 0 0 1 12 0v3m0 0v-1a4 4 0 0 1 8 0v1"/></>,
  community: <><circle cx="12" cy="5" r="3"/><circle cx="5" cy="17" r="3"/><circle cx="19" cy="17" r="3"/><path d="m10 8-4 6m8-6 4 6M8 17h8"/></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 5h3m3 0h3"/></>,
  activity: <><path d="M3 12h4l3-8 4 16 3-8h4"/><rect x="2" y="2" width="20" height="20" rx="4"/></>,
  feedback: <><path d="M20 15a2 2 0 0 1-2 2H9l-5 4V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2zM8 8h8m-8 4h5"/></>,
  archive: <><rect x="3" y="3" width="18" height="5" rx="1"/><path d="M5 8v12h14V8m-10 5h6"/></>,
  search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></>,
  external: <><path d="M13 4h7v7m0-7-10 10m9 0v6H4V5h6"/></>,
  menu: <path d="M4 6h16M4 12h16M4 18h16"/>,
  close: <path d="m6 6 12 12M6 18 18 6"/>,
  arrow: <path d="M20 12H4m7-7-7 7 7 7"/>,
  check: <path d="m5 12 4 4L19 6"/>,
  plus: <path d="M12 5v14M5 12h14"/>,
};
export function AdminIcon({name, size = 20}: {name: IconName; size?: number}) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}
const base="/dashboard/admin";
const groups: { label: string; links: { route: string; title: string; icon: IconName }[] }[] = [
  {label:"סקירה ותקשורת", links:[{route:"",title:"לוח בקרה",icon:"home"},{route:"/support",title:"פניות והודעות",icon:"inbox"},{route:"/attention",title:"דורש טיפול",icon:"alert"}]},
  {label:"אנשים וקהילות", links:[{route:"/mentors",title:"חונכים",icon:"users"},{route:"/parents",title:"הורים",icon:"parent"},{route:"/communities",title:"קהילות",icon:"community"}]},
  {label:"ניהול פעילות", links:[{route:"/meetings",title:"פגישות",icon:"calendar"},{route:"/activities",title:"פעילויות",icon:"activity"},{route:"/feedback",title:"משובים",icon:"feedback"}]},
  {label:"מערכת", links:[{route:"/search",title:"חיפוש במערכת",icon:"search"},{route:"/deleted-accounts",title:"חשבונות שנמחקו",icon:"archive"}]},
];
export default function AdminShell({children}: {children: ReactNode}) {
  const pathname=usePathname();
  const [open,setOpen]=useState(false);
  const current=groups.flatMap(g=>g.links).find(l=>l.route ? pathname===base+l.route || pathname.startsWith(base+l.route+"/") : pathname===base);
  return <div data-admin-shell="" dir="rtl">
    <aside className="admin-sidebar" aria-label="תפריט ניהול">
      <div className="admin-brand">
        <Link href={base} className="admin-brand-link" onClick={()=>setOpen(false)}><span className="admin-logo"><Image src="/mentorlink-logo.png" alt="MentorLink" width={76} height={54} priority/></span><span><strong>MentorLink</strong><small>סביבת הניהול</small></span></Link>
        <button className="admin-mobile-menu" type="button" aria-label={open?"סגור תפריט":"פתח תפריט"} aria-expanded={open} aria-controls="admin-navigation" onClick={()=>setOpen(!open)}><AdminIcon name={open?"close":"menu"}/></button>
      </div>
      <nav id="admin-navigation" className={open?"admin-nav admin-nav-open":"admin-nav"}>{groups.map(g=><section key={g.label}><p>{g.label}</p>{g.links.map(l=><Link key={l.route} href={base+l.route} aria-current={current===l?"page":undefined} className={current===l?"admin-nav-link is-active":"admin-nav-link"} onClick={()=>setOpen(false)}><AdminIcon name={l.icon}/><span>{l.title}</span>{current===l&&<span className="admin-active-dot"/>}</Link>)}</section>)}<Link href="/" className="admin-nav-link admin-public-link" onClick={()=>setOpen(false)}><AdminIcon name="external"/><span>לאתר הציבורי</span></Link></nav>
    </aside>
    <div className="admin-workspace">
      <header className="admin-topbar"><div className="admin-breadcrumb"><span>ניהול</span><span aria-hidden="true">/</span><strong>{current?.title??"לוח בקרה"}</strong></div><Link href={base+"/search"} className="admin-global-search"><AdminIcon name="search" size={18}/><span>חיפוש במערכת</span></Link></header>
      <div className="admin-content">{children}</div>
    </div>
  </div>;
}

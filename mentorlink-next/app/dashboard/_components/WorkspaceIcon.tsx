import type { ReactNode } from "react";

export type WorkspaceIconName = "home" | "calendar" | "inbox" | "clock" | "book" | "plus" | "activity" | "users" | "feedback" | "search" | "account" | "check" | "arrow" | "family" | "menu" | "logout";
const iconPaths: Record<WorkspaceIconName, ReactNode> = {
  home:<><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/></>,
  calendar:<><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 5h3m3 0h3"/></>,
  inbox:<><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/></>,
  clock:<><circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/></>,
  book:<><path d="M12 6c-3-3-6-3-9-2v15c4-1 7 0 9 2 2-2 5-3 9-2V4c-3-1-6-1-9 2Zm0 0v15"/></>,
  plus:<><rect x="3" y="3" width="18" height="18" rx="5"/><path d="M12 7v10M7 12h10"/></>,
  activity:<><rect x="2.5" y="2.5" width="19" height="19" rx="4"/><path d="M4.5 12h4l3-6 3.5 12 3-6h2"/></>,
  users:<><circle cx="9" cy="8" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3M16 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v2"/></>,
  feedback:<><path d="M20 15a2 2 0 0 1-2 2H9l-5 4V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2zM8 8h8m-8 4h5"/></>,
  search:<><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></>,
  account:<><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 1 1 16 0v2"/></>,
  check:<><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></>,
  arrow:<path d="M20 12H4m7-7-7 7 7 7"/>,
  family:<><circle cx="8" cy="7" r="3"/><circle cx="17" cy="12" r="2.5"/><path d="M2 20v-3a6 6 0 0 1 12 0v3m0 0v-1a4 4 0 0 1 8 0v1"/></>,
  menu:<path d="M4 6h16M4 12h16M4 18h16"/>,
  logout:<><path d="M9 4H4v16h5m4-12 5 4-5 4m-3-4h8"/></>,
};
const routeIcons: Record<string, WorkspaceIconName> = {
  meetings:"calendar", requests:"calendar", inquiries:"inbox", scheduling:"clock", subjects:"book",
  new:"plus", activities:"activity", "activity-registrations":"users", feedback:"feedback", discover:"search",
  account:"account", preferences:"family", mentor:"home", parent:"home",
};
export default function WorkspaceIcon({name, route, size=20}: {name?:WorkspaceIconName;route?:string;size?:number}) {
  const key=name??routeIcons[route?.split("/").filter(Boolean).at(-1)??""]??"home";
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{iconPaths[key]}</svg>;
}

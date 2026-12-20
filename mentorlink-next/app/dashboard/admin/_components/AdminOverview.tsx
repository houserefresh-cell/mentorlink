"use client";
import Link from "next/link";
import { AdminIcon, type IconName } from "./AdminShell";

export type Summary = {
  mentorProfiles: number;
  publishedMentors: number;
  pendingMentors: number;
  pausedMentors: number;
  mentorActivities: number;
  publishedActivities: number;
  meetingRequests: number;
  pendingMeetings: number;
  acceptedMeetings: number;
  unresolvedFeedback: number;
  suspendedAccounts: number;
  blockedAccounts: number;
};

export type AttentionCard = {
  title: string;
  value: number;
  detail: string;
};

export function AdminOverview({summary,attention,loading,error}: {summary:Summary|null;attention:AttentionCard[];loading:boolean;error:string}) {
  const base="/dashboard/admin";
  const metrics: {label:string;value:number;icon:IconName;route:string;tone:string}[] = summary ? [
    {label:"חונכים שפורסמו",value:summary.publishedMentors,icon:"users",route:"/mentors",tone:"green"},
    {label:"חונכים ממתינים",value:summary.pendingMentors,icon:"alert",route:"/mentors",tone:"amber"},
    {label:"פעילויות שפורסמו",value:summary.publishedActivities,icon:"activity",route:"/activities",tone:"blue"},
    {label:"פגישות ממתינות",value:summary.pendingMeetings,icon:"calendar",route:"/meetings",tone:"purple"},
  ] : [];
  const quick:{title:string;route:string;icon:IconName}[]=[
    {title:"חונכים",route:"/mentors",icon:"users"},{title:"הורים",route:"/parents",icon:"parent"},{title:"קהילות",route:"/communities",icon:"community"},{title:"פניות והודעות",route:"/support",icon:"inbox"},
    {title:"פגישות",route:"/meetings",icon:"calendar"},{title:"פעילויות",route:"/activities",icon:"activity"},{title:"משובים",route:"/feedback",icon:"feedback"},{title:"חשבונות שנמחקו",route:"/deleted-accounts",icon:"archive"},
  ];
  return <main dir="rtl" className="space-y-5">
    <header className="admin-hero"><div><h1>לוח הבקרה</h1><p>מצב המערכת, אישורים ופעילות — הכל במקום אחד.</p></div><Link href={base+"/attention"}>למשימות הדורשות טיפול <AdminIcon name="arrow" size={17}/></Link></header>
    {error&&<div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 font-bold text-red-800">{error}</div>}
    {loading?<div className="admin-card" role="status">טוען נתונים…</div>:summary&&<>
      <section aria-label="מדדים מרכזיים" className="admin-metrics">{metrics.map(m=><Link href={base+m.route} className="admin-card admin-metric" data-tone={m.tone} key={m.label}><div className="admin-metric-top"><span>{m.label}</span><span className="admin-metric-icon"><AdminIcon name={m.icon}/></span></div><strong className="admin-metric-value">{m.value}</strong><span className="admin-metric-footer">לניהול <AdminIcon name="arrow" size={14}/></span></Link>)}</section>
      <div className="admin-overview-grid">
        <section className="admin-card"><div className="admin-section-heading"><h2><span className="admin-section-icon admin-section-attention"><AdminIcon name="alert" size={19}/></span>דורש תשומת לב</h2><Link href={base+"/attention"}>לכל המשימות ←</Link></div>{attention.map(item=><div className="admin-task" key={item.title}><span className="admin-task-value" data-zero={item.value===0}>{item.value}</span><div><strong>{item.title}</strong><p>{item.detail}</p></div></div>)}{!attention.length&&<p className="text-slate-500">אין פריטים להצגה.</p>}</section>
        <section className="admin-card"><div className="admin-section-heading"><h2><span className="admin-section-icon"><AdminIcon name="activity" size={19}/></span>תמונת מצב</h2></div>
          <Progress tone="green" label="חונכים שפורסמו" value={summary.publishedMentors} total={summary.mentorProfiles}/>
          <Progress tone="blue" label="פעילויות שפורסמו" value={summary.publishedActivities} total={summary.mentorActivities}/>
          <Progress tone="purple" label="פגישות שאושרו" value={summary.acceptedMeetings} total={summary.meetingRequests}/>
          <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
            {[[ "חונכים מושעים",summary.suspendedAccounts],["חשבונות חסומים",summary.blockedAccounts],["חונכים שהושהו מפרסום",summary.pausedMentors],["משובים פתוחים",summary.unresolvedFeedback]].map(([label,value])=><div key={label} className="rounded-xl bg-slate-50 p-3"><p className="text-xs text-slate-600">{label}</p><strong className="text-xl font-bold">{value}</strong></div>)}
          </div>
        </section>
      </div>
      <section className="admin-card"><div className="admin-section-heading"><h2><span className="admin-section-icon admin-section-quick"><AdminIcon name="home" size={19}/></span>גישה מהירה</h2></div><div className="admin-quick-grid">{quick.map(q=><Link key={q.route} href={base+q.route} className="admin-quick-link" data-icon={q.icon}><span className="admin-quick-icon"><AdminIcon name={q.icon}/></span><span>{q.title}</span><span className="admin-quick-arrow"><AdminIcon name="arrow" size={15}/></span></Link>)}</div></section>
    </>}
  </main>;
}

function Progress({label,value,total,tone}:{label:string;value:number;total:number;tone:"green"|"blue"|"purple"}) {
  const width=total>0?Math.min(100,Math.max(0,value/total*100)):0;
  return <div className="admin-progress" data-tone={tone}><div className="admin-progress-label"><strong>{label}</strong><span>{value} מתוך {total}</span></div><div className="admin-progress-track" aria-hidden="true"><span style={{width:width+"%"}}/></div></div>;
}

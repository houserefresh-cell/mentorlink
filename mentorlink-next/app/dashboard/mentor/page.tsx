"use client";
import Link from "next/link";
import { useMentorDashboard } from "./_components/MentorDashboardShell";
import WorkspaceIcon, {type WorkspaceIconName} from "../_components/WorkspaceIcon";

export default function MentorDashboardPage(){
 const summary=useMentorDashboard();
 const cards:{title:string;value:number;href:string;important?:boolean;tone:string;icon:WorkspaceIconName}[]=[
  {title:"בקשות פגישה שמחכות לפעולתך",value:summary.mentorActionMeetings,href:"/dashboard/mentor/meetings?view=mentor-action",important:summary.mentorActionMeetings>0,tone:"amber",icon:"calendar"},
  {title:"הצעות שמחכות לתשובת ההורה",value:summary.waitingForParent,href:"/dashboard/mentor/meetings?view=waiting-parent",tone:"purple",icon:"clock"},
  {title:"פניות כלליות פעילות",value:summary.activeInquiries,href:"/dashboard/mentor/inquiries#active-inquiries",important:summary.activeInquiries>0,tone:"blue",icon:"inbox"},
  {title:"פגישות קרובות שאושרו",value:summary.upcomingMeetings,href:"/dashboard/mentor/meetings?view=upcoming-approved",tone:"green",icon:"check"},
 ];
 const state=(value:boolean|null,positive:string,negative:string)=>value===null?"לא ניתן לטעון כעת":value?positive:negative;
 if(summary.summaryState==="loading")return <p role="status" className="rounded-2xl bg-white p-6 font-bold text-slate-600">טוען את סיכום הפעילות...</p>;
 if(summary.summaryState==="error")return <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-800"><h1 className="text-2xl font-black">לא ניתן לטעון את סיכום הפעילות כרגע</h1><p className="mt-2">אפשר לנסות לרענן את העמוד או לעבור ישירות דרך תפריט החונכים.</p></div>;
 return <div className="mx-auto max-w-6xl">
  <h1 className="role-home-title">עמוד הבית</h1><p className="mt-2 text-slate-600">כל מה שדורש את תשומת לבכם, במקום אחד.</p>
  <section aria-labelledby="mentor-activities-title" className="role-hero mt-6">
    <h2 id="mentor-activities-title" className="text-2xl font-black sm:text-3xl">הפעילויות שלך במרכז</h2>
    <p className="mt-2 max-w-2xl text-blue-50">פתחו פעילות חד־פעמית או סדרה, ונהלו את הטיוטות וההרשמות מאזור אחד.</p>
    <div className="mt-5 flex flex-wrap gap-3"><Link href="/dashboard/mentor/activities/new" className="role-hero-primary min-h-12 rounded-xl bg-white px-5 py-3 font-bold text-blue-800 shadow-md hover:bg-blue-50"><WorkspaceIcon name="plus" size={19}/>פתיחת פעילות חדשה</Link><Link href="/dashboard/mentor/activities" className="min-h-12 rounded-xl border border-white/70 bg-blue-950/20 px-5 py-3 font-bold text-white hover:bg-blue-950/35">הפעילויות שלי</Link></div>
  </section>
  <section aria-labelledby="mentor-actions-title" className="role-home-section">
    <h2 id="mentor-actions-title" className="role-section-title"><span className="role-section-icon"><WorkspaceIcon name="inbox"/></span>מה דורש טיפול</h2>
    <div className="mt-4 grid grid-cols-2 gap-3 xl:grid-cols-4">{cards.map(card=><Link key={card.title} href={card.href} data-tone={card.tone} className={"role-metric "+(card.important?"ring-2 ring-amber-100":"")}><div className="role-metric-top"><span className="role-metric-value">{card.value}</span><span className="role-metric-icon"><WorkspaceIcon name={card.icon}/></span></div><h3 className="mt-3 font-bold">{card.title}</h3><span className="role-metric-footer">לצפייה <WorkspaceIcon name="arrow" size={15}/></span></Link>)}</div>
  </section>
  <section aria-labelledby="mentor-status-title" className="role-home-section">
    <h2 id="mentor-status-title" className="role-section-title"><span className="role-section-icon"><WorkspaceIcon name="account"/></span>מצב החשבון</h2>
    <div className="mt-4 grid gap-4 sm:grid-cols-2">
      <Link href="/dashboard/mentor/scheduling" className="role-status-card"><span className="role-state-icon" data-state={String(summary.availabilityConfigured)}><WorkspaceIcon name="clock"/></span><div><h3 className="font-bold">מצב הזמינות</h3><p className="mt-2 text-slate-600">{state(summary.availabilityConfigured,"קיימת זמינות פעילה","עדיין לא הוגדרה זמינות פעילה")}</p></div></Link>
      <Link href="/dashboard/mentor/profile" className="role-status-card"><span className="role-state-icon" data-state={String(summary.profileConfigured)}><WorkspaceIcon name="account"/></span><div><h3 className="font-bold">מצב הפרופיל</h3><p className="mt-2 text-slate-600">{state(summary.profileConfigured,"פרטי הפרופיל הבסיסיים הושלמו","הפרופיל עדיין דורש השלמה")}</p></div></Link>
    </div>
  </section>
  <section aria-labelledby="mentor-quick-title" className="role-home-section">
    <h2 id="mentor-quick-title" className="role-section-title"><span className="role-section-icon"><WorkspaceIcon name="plus"/></span>פעולות מהירות</h2>
    <div className="mt-4 flex flex-wrap gap-3"><Link href="/dashboard/mentor/activities/new" className="role-quick-action min-h-12 rounded-xl bg-blue-700 px-5 py-3 font-bold text-white"><WorkspaceIcon name="plus"/>פתיחת פעילות חדשה</Link><Link href="/dashboard/mentor/discover" className="role-quick-action min-h-12 rounded-xl border border-blue-300 bg-white px-5 py-3 font-bold text-blue-800"><WorkspaceIcon name="search"/>חיפוש חונכים ופעילויות</Link></div>
  </section>
 </div>
}

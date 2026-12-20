import Link from "next/link";
import WorkspaceIcon from "../_components/WorkspaceIcon";
import { Suspense } from "react";
import { getPublishedMentors } from "@/lib/public-mentor-data";
import type { PublicMentor } from "@/lib/public-mentor-core";
import ParentActionSummary from "./_components/ParentActionSummary";
import ParentActivityDiscovery from "./_components/ParentActivityDiscovery";
import ParentMarketplaceSubjectDiscovery from "./_components/ParentMarketplaceSubjectDiscovery";
import ParentUpcomingWeek from "./_components/ParentUpcomingWeek";
export default async function ParentHomePage(){let mentors:PublicMentor[]=[];try{mentors=await getPublishedMentors()}catch{console.error("Unable to load the parent mentor directory.")}return <div className="mx-auto max-w-7xl"><section className="role-hero"><p className="font-bold text-teal-100">ברוכים הבאים ל־MentorLink</p><h1 className="mt-2 text-3xl font-black leading-tight text-slate-950 sm:text-4xl">מכירים את כל הטוב שיש לקהילה להציע</h1><p className="mt-4 max-w-4xl text-lg leading-8 text-slate-700">כאן ילדים מגלים תחומי עניין וכישרונות, חונכים משתפים ידע וניסיון, והורים מכירים אנשים חדשים ויוצרים הזדמנויות יחד. לפעמים החיבור מתחיל בפעילות, במפגש או בשאלה קטנה — וממשיך להיכרות, לחברות ולדרך משותפת.</p><p className="mt-4 text-base font-bold text-teal-100">הדברים הטובים ביותר מתחילים בחיבור אנושי.</p><Link href="#marketplace" className="role-hero-primary mt-5 rounded-xl bg-white px-5 py-3 font-bold text-teal-800"><WorkspaceIcon name="search"/>חיפוש חונכים ופעילויות</Link></section><ParentUpcomingWeek/><div className="mt-6"><ParentActionSummary/></div><ParentMarketplaceSubjectDiscovery/><Suspense fallback={<p className="py-10 text-center font-bold text-slate-500">טוען פעילויות וחונכים...</p>}><ParentActivityDiscovery mentors={mentors}/></Suspense>
<p className="mt-8 text-sm text-slate-500">בקשות שכבר שלחתם זמינות תמיד בעמוד <Link href="/dashboard/parent/requests" className="font-bold text-blue-700 underline">הבקשות והפגישות שלי</Link>.</p></div>}

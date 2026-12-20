"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { getDashboardPath } from "@/lib/auth-routing";
import SupportContactPanel from "@/app/_components/SupportContactPanel";

export default function ContactPage() {
  const [backHref, setBackHref] = useState("/");
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (data.session?.user) {
          const path = await getDashboardPath(data.session.user.id);
          if (active) setBackHref(path);
        }
      } catch { /* The public page remains available. */ }
      finally { if (active) setReady(true); }
    })();
    return () => { active = false; };
  }, []);
  return (
    <main dir="rtl" className="mx-auto w-full max-w-4xl px-4 py-8 text-slate-900">
      {ready && <Link href={backHref} className="font-bold text-blue-700">← {backHref === "/" ? "חזרה לאתר" : "חזרה לחשבון שלי"}</Link>}
      <h1 className="mb-4 mt-4 text-3xl font-black">פנייה למנהל MentorLink</h1>
      <SupportContactPanel />
    </main>
  );
}

"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { supabase } from "@/lib/supabase";
export default function SupportLink() {
  const pathname=usePathname();
  const [count,setCount]=useState(0);
  useEffect(()=>{
    let active=true;
    async function refresh(){
      const {data}=await supabase.auth.getSession();
      if(!data.session){if(active)setCount(0);return;}
      try{
        const r=await fetch("/api/support",{headers:{Authorization:`Bearer ${data.session.access_token}`},cache:"no-store"});
        if(r.ok){const body=await r.json();if(active)setCount(body.unreadCount??0);}
      }catch{/* contact remains available */}
    }
    void refresh();
    const timer=setInterval(refresh,60000);
    return()=>{active=false;clearInterval(timer);};
  },[pathname]);
  if(pathname.startsWith("/dashboard/admin")||pathname==="/contact")return null;
  return <Link dir="rtl" href="/contact" className="fixed bottom-4 left-4 z-40 inline-flex items-center gap-2 rounded-full bg-blue-700 px-4 py-3 text-sm font-black text-white shadow-lg ring-2 ring-white hover:bg-blue-800" aria-label={count?`פנייה למנהל, ${count} הודעות חדשות`:"פנייה למנהל"}>פנייה למנהל {count>0&&<span className="rounded-full bg-white px-2 text-blue-800">{count}</span>}</Link>;
}

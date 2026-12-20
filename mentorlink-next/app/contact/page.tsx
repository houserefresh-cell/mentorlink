"use client";
import Link from "next/link";
import { FormEvent,useEffect,useState } from "react";
import { supabase } from "@/lib/supabase";
import { SUPPORT_CATEGORIES,SUPPORT_STATUSES,SupportThread } from "@/lib/support-core";
import SupportConversation from "@/app/_components/SupportConversation";

export default function ContactPage(){
  const [ready,setReady]=useState(false),[token,setToken]=useState(""),[name,setName]=useState(""),[email,setEmail]=useState(""),[phone,setPhone]=useState(""),[category,setCategory]=useState("other"),[message,setMessage]=useState(""),[website,setWebsite]=useState(""),[threads,setThreads]=useState<SupportThread[]>([]),[current,setCurrent]=useState<SupportThread|null>(null),[busy,setBusy]=useState(false),[notice,setNotice]=useState(""),[error,setError]=useState("");
  const headers=(access=token)=>({"Content-Type":"application/json",...(access?{Authorization:`Bearer ${access}`}:{})});
  async function refresh(access=token){
    if(!access)return;
    const r=await fetch("/api/support",{headers:headers(access),cache:"no-store"});
    if(!r.ok)throw new Error("לא ניתן לטעון פניות");
    const data=await r.json();setThreads(data.threads??[]);
  }
  useEffect(()=>{let active=true;void (async()=>{try{
    const {data}=await supabase.auth.getSession();
    if(!active)return;
    const session=data.session;
    if(session?.user.email_confirmed_at){setToken(session.access_token);setEmail(session.user.email??"");setName([session.user.user_metadata?.first_name,session.user.user_metadata?.last_name].filter(v=>typeof v==="string").join(" "));await refresh(session.access_token);}
  }catch{if(active)setError("לא ניתן לטעון את הפניות כרגע.");}finally{if(active)setReady(true);}})();return()=>{active=false;};},[]);
  async function open(id:string){setError("");try{
    const r=await fetch(`/api/support?id=${id}`,{headers:headers(),cache:"no-store"});if(!r.ok)throw new Error("לא ניתן לפתוח פנייה");
    const data=await r.json();setCurrent(data.thread);setMessage("");
    await fetch("/api/support",{method:"PATCH",headers:headers(),body:JSON.stringify({id,updatedAt:data.thread.updated_at})});await refresh();
  }catch(e){setError(e instanceof Error?e.message:"לא ניתן לפתוח פנייה");}}
  async function send(e:FormEvent){e.preventDefault();setBusy(true);setError("");setNotice("");try{
    const r=await fetch("/api/support",{method:"POST",headers:headers(),body:JSON.stringify({name,email,phone,category,message,website,threadId:current?.id})});
    const data=await r.json();if(!r.ok)throw new Error(data.error||"לא ניתן לשלוח");
    setMessage("");setNotice(token?"הפנייה נשמרה. תוכלו לראות כאן את המענה.":"הפנייה נשמרה. מענה יישלח לכתובת המייל שמסרתם.");
    if(token){await refresh();await open(data.id);}
  }catch(e){setError(e instanceof Error?e.message:"לא ניתן לשלוח");}finally{setBusy(false);}}
  const field="w-full rounded-xl border border-slate-300 bg-white p-3";
  return <main dir="rtl" className="mx-auto w-full max-w-4xl px-4 py-8 text-slate-900"><Link href="/" className="text-blue-700 font-bold">← חזרה לאתר</Link><h1 className="mt-4 text-3xl font-black">פנייה למנהל MentorLink</h1><p className="mt-2 text-slate-600">כאן אפשר לפנות אלינו גם ללא הרשמה.</p>
    {!ready?<p className="mt-6">טוען…</p>:<div className="mt-6 grid gap-5 md:grid-cols-[1fr_2fr]">{token&&<aside className="space-y-2"><button onClick={()=>{setCurrent(null);setMessage("");}} className="w-full rounded-xl bg-blue-700 p-3 font-bold text-white">פנייה חדשה</button>{threads.map(t=><button key={t.id} onClick={()=>void open(t.id)} className="block w-full rounded-xl border bg-white p-3 text-right"><b>{SUPPORT_CATEGORIES[t.category]}</b>{t.user_unread&&<span className="mr-2 text-blue-700">חדש</span>}<p className="text-sm">{SUPPORT_STATUSES[t.status]}</p></button>)}</aside>}
      <section className="rounded-2xl border bg-white p-5 md:col-start-2"><h2 className="mb-4 font-black">{current?SUPPORT_CATEGORIES[current.category]:"כתבו לנו"}</h2>{current&&<SupportConversation messages={current.messages??[]}/>}
      <form onSubmit={send} className="mt-4 space-y-3">{!current&&<><label className="block">שם מלא<input className={field} required maxLength={120} value={name} onChange={e=>setName(e.target.value)}/></label>{!token&&<label className="block">אימייל לקבלת תשובה<input dir="ltr" type="email" required maxLength={254} className={field} value={email} onChange={e=>setEmail(e.target.value)}/></label>}<label className="block">טלפון (לא חובה)<input dir="ltr" type="tel" maxLength={40} className={field} value={phone} onChange={e=>setPhone(e.target.value)}/></label><label className="block">נושא<select className={field} value={category} onChange={e=>setCategory(e.target.value)}>{Object.entries(SUPPORT_CATEGORIES).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label></>}
      <div className="hidden" aria-hidden="true"><input tabIndex={-1} autoComplete="off" value={website} onChange={e=>setWebsite(e.target.value)}/></div><label className="block">הודעה<textarea className={field+" min-h-32"} required maxLength={4000} value={message} onChange={e=>setMessage(e.target.value)}/></label><p className="text-xs text-slate-600">אין לשלוח סיסמאות, קודי אימות או פרטים רגישים שאינם נחוצים.</p><button disabled={busy} className="rounded-xl bg-blue-700 px-5 py-3 font-bold text-white disabled:opacity-50">{busy?"שולח…":"שליחת הודעה למנהל"}</button></form>
      {notice&&<p role="status" className="mt-3 text-green-800">{notice}</p>}{error&&<p role="alert" className="mt-3 text-red-700">{error}</p>}</section></div>}
  </main>;
}

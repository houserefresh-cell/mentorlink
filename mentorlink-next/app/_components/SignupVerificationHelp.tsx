"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { SIGNUP_EMAIL_MESSAGE, RESEND_EMAIL_MESSAGE } from "@/lib/signup-email-copy";

export default function SignupVerificationHelp({ email, redirectTo }: { email: string; redirectTo: string }) {
  const [remaining, setRemaining] = useState(60);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState("");
  useEffect(() => {
    if (remaining <= 0) return;
    const timer = window.setTimeout(() => setRemaining((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [remaining]);
  async function resend() {
    if (remaining || busy) return;
    setBusy(true);
    setRemaining(60);
    try {
      await supabase.auth.resend({ type: "signup", email, options: { emailRedirectTo: redirectTo } });
    } catch {
      // A public response must not reveal whether an address is registered.
    } finally {
      setFeedback(RESEND_EMAIL_MESSAGE);
      setBusy(false);
    }
  }
  return <div dir="rtl" className="mt-5 space-y-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-slate-800">
    <p role="status">{SIGNUP_EMAIL_MESSAGE}</p>
    <p>כתובת: <b dir="ltr" className="break-all">{email}</b></p>
    <p>בדקו גם בתיקיית הספאם. אם כבר נרשמתם, אפשר <Link className="font-bold text-blue-700 underline" href="/login">להתחבר</Link> או <Link className="font-bold text-blue-700 underline" href="/forgot-password">לאפס סיסמה</Link>.</p>
    <button type="button" disabled={busy || remaining > 0} onClick={() => void resend()} className="rounded-xl border border-blue-600 bg-white px-4 py-2 font-bold text-blue-800 disabled:opacity-50">{busy ? "שולח…" : remaining ? `שליחה מחדש בעוד ${remaining} שניות` : "שלחו שוב מייל אימות"}</button>
    {feedback && <p role="status">{feedback}</p>}
  </div>;
}

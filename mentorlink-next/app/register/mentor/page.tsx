"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import PasswordInput from "@/app/_components/PasswordInput";
import { supabase } from "../../../lib/supabase";
import MentorOnboardingPage from "../../dashboard/mentor/onboarding/page";
import { resolveMentorRegistrationView } from "../../../lib/mentor-register-view";
import RegistrationSupport from "@/app/_components/RegistrationSupport";
import SignupVerificationHelp from "@/app/_components/SignupVerificationHelp";
import { isPrivateSignupError } from "@/lib/signup-email-copy";
import RegistrationIntro from "@/app/_components/RegistrationIntro";

type OwnerType = "mentor" | "parent_guardian";

export default function MentorRegisterPage() {
  const router = useRouter();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [ownerType, setOwnerType] = useState<OwnerType>("mentor");
  const [message, setMessage] = useState("");
  const [verification, setVerification] = useState<{ email: string; redirectTo: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState<"loading" | "signup" | "onboarding">(
    "loading",
  );

  useEffect(() => {
    async function protectRegistration() {
      const { data } = await supabase.auth.getUser();
      if (!data.user) {
        setView("signup");
        return;
      }

      const [profileResult, publicationResult] = await Promise.all([
        supabase
          .from("mentor_profiles")
          .select("first_name, birth_date, bio")
          .eq("user_id", data.user.id)
          .maybeSingle(),
        supabase
          .from("mentor_publication")
          .select("status")
          .eq("user_id", data.user.id)
          .maybeSingle(),
      ]);
      const profile = profileResult.data;
      const publicationStatus = publicationResult.data?.status ?? null;
      const resolution = resolveMentorRegistrationView({
        isAuthenticated: true,
        role: data.user.user_metadata?.role,
        hasCompletedMentorProfile: Boolean(
          profile?.first_name && profile?.birth_date && profile?.bio,
        ),
        hasSubmittedForReview: [
          "pending_review",
          "approved",
          "published",
          "paused",
        ].includes(publicationStatus ?? ""),
      });

      if (resolution.view === "redirect") {
        router.replace(resolution.destination);
        return;
      }

      setView(resolution.view);
    }

    void protectRegistration();
  }, [router]);

  const metadata = {
    first_name: firstName.trim(),
    last_name: lastName.trim(),
    role: "mentor",
    account_owner_type: ownerType,
  };

  async function registerWithEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setVerification(null);
    const submittedEmail = email.trim().toLowerCase();
    const redirectTo = `${window.location.origin}/auth/callback?flow=mentor_register&owner_type=${ownerType}`;
    try {
      const { data, error } = await supabase.auth.signUp({
        email: submittedEmail, password,
        options: { data: metadata, emailRedirectTo: redirectTo },
      });
      if (error && !isPrivateSignupError(error.code)) {
        setMessage("שגיאה: לא ניתן להשלים את ההרשמה כרגע. בדקו את הפרטים ונסו שוב.");
      } else if (data.session && data.user?.email_confirmed_at) {
        setMessage("כתובת האימייל אומתה. אפשר להמשיך להרשמה.");
      } else {
        setVerification({ email: submittedEmail, redirectTo });
        setPassword("");
      }
    } catch {
      setMessage("שגיאה: לא ניתן להשלים את ההרשמה כרגע. נסו שוב.");
    } finally {
      setLoading(false);
    }
  }

  if (view === "loading") {
    return (
      <main
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-slate-50"
      >
        <p className="text-lg font-bold text-slate-600">טוען...</p>
      </main>
    );
  }

  if (view === "onboarding") {
    return <div className="registration-surface"><MentorOnboardingPage /><RegistrationSupport compact /></div>;
  }

  return (
    <main dir="rtl" data-registration-role="mentor" className="registration-surface registration-form-page min-h-screen px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto w-full max-w-6xl">
        <div className="registration-form-grid grid items-start gap-7 lg:grid-cols-[0.9fr_1.1fr]">
        <RegistrationIntro role="mentor" />
        <div>
        <div className="registration-form-heading mb-5">
          <h1 className="mb-3 text-4xl font-extrabold text-slate-900">הצטרפות כחונכים</h1>
          <p className="text-lg text-slate-600">חשבון אחד מנהל פרופיל חונך אחד.</p>
        </div>
        <div className="registration-form-card rounded-[2rem] border border-violet-200 bg-white p-5 shadow-xl sm:p-8 md:p-10">
          <div className="grid gap-5 md:grid-cols-2">
            <label className="text-base font-extrabold text-slate-950">שם פרטי<input required value={firstName} onChange={(e) => setFirstName(e.target.value)} className="mt-2 w-full rounded-xl border-2 border-slate-500 bg-white px-4 py-3 font-semibold text-slate-950 outline-none focus:border-blue-700 focus:ring-4 focus:ring-blue-100" /></label>
            <label className="text-base font-extrabold text-slate-950">שם משפחה<input required value={lastName} onChange={(e) => setLastName(e.target.value)} className="mt-2 w-full rounded-xl border-2 border-slate-500 bg-white px-4 py-3 font-semibold text-slate-950 outline-none focus:border-blue-700 focus:ring-4 focus:ring-blue-100" /></label>
          </div>

          <fieldset className="mt-6">
            <legend className="mb-3 font-extrabold">למי שייכת כתובת המייל?</legend>
            <div className="space-y-3">
              <OwnerChoice checked={ownerType === "mentor"} onChange={() => setOwnerType("mentor")} label="לחונך" />
              <OwnerChoice checked={ownerType === "parent_guardian"} onChange={() => setOwnerType("parent_guardian")} label="להורה או לאפוטרופוס שמנהל את החשבון" />
            </div>
          </fieldset>

          {ownerType === "parent_guardian" && (
            <div className="mt-5 rounded-xl border border-blue-200 bg-blue-50 p-4 text-blue-900">
              <p className="font-bold">חשבון חונך קטין המנוהל בידי הורה</p>
              <p className="mt-2 text-sm">פרופיל החונך עדיין שייך לחונך עצמו. בשלב הפיילוט כל כתובת מייל יכולה לנהל חשבון חונך אחד בלבד.</p>
            </div>
          )}

          <form onSubmit={registerWithEmail} className="mt-6">
            <label className="text-base font-extrabold text-slate-950">אימייל<input type="email" dir="ltr" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-2 w-full rounded-xl border-2 border-slate-500 bg-white px-4 py-3 text-left font-semibold text-slate-950 outline-none focus:border-blue-700 focus:ring-4 focus:ring-blue-100" /></label>
            <label className="mt-5 block text-base font-extrabold text-slate-950">סיסמה<PasswordInput ariaLabel="סיסמה" value={password} required minLength={6} onChange={(e) => setPassword(e.target.value)} className="mt-2" /></label>
            <button disabled={loading} className="registration-submit mt-7 w-full rounded-xl bg-gradient-to-l from-violet-700 to-fuchsia-600 py-4 text-lg font-bold text-white shadow-lg disabled:bg-slate-400">{loading ? "ממשיך..." : "הרשמה עם מייל"}</button>
          </form>

          {verification && <SignupVerificationHelp key={verification.email} {...verification} />}
          {message && <p className={`mt-5 rounded-xl p-4 text-center ${message.startsWith("שגיאה") ? "bg-red-50 text-red-700" : "bg-green-50 text-green-700"}`}>{message}</p>}
        </div>
        <div id="registration-help"><RegistrationSupport /></div>
        <p className="mt-7 text-center text-slate-600">כבר יש לכם חשבון? <Link href="/login" className="font-bold text-blue-600">התחברו כאן</Link></p>
        </div></div>
      </div>
    </main>
  );
}

function OwnerChoice({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return <label className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 font-bold ${checked ? "border-blue-500 bg-blue-50" : "border-slate-200"}`}><input type="radio" name="ownerType" checked={checked} onChange={onChange} className="h-5 w-5 accent-blue-600" />{label}</label>;
}

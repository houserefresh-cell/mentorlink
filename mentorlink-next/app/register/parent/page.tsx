"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import PasswordInput from "@/app/_components/PasswordInput";
import RegistrationSupport from "@/app/_components/RegistrationSupport";
import SignupVerificationHelp from "@/app/_components/SignupVerificationHelp";
import { isPrivateSignupError } from "@/lib/signup-email-copy";
import RegistrationIntro from "@/app/_components/RegistrationIntro";
import { supabase } from "@/lib/supabase";

export default function ParentRegisterPage() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [verification, setVerification] = useState<{ email: string; redirectTo: string } | null>(null);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setVerification(null);
    setError("");
    const submittedEmail = email.trim().toLowerCase();
    const redirectTo = `${window.location.origin}/auth/callback?flow=parent_register&returnTo=${encodeURIComponent(new URLSearchParams(window.location.search).get("returnTo") ?? "")}`;
    try {
      const { error: signUpError } = await supabase.auth.signUp({
        email: submittedEmail, password,
        options: {
          emailRedirectTo: redirectTo,
          data: { first_name: firstName.trim(), last_name: lastName.trim(), phone: phone.trim(), role: "parent" },
        },
      });
      if (signUpError && !isPrivateSignupError(signUpError.code)) {
        setError("לא ניתן להשלים את ההרשמה כרגע. בדקו את הפרטים ונסו שוב.");
        return;
      }
      setVerification({ email: submittedEmail, redirectTo });
      setPassword("");
    } catch {
      setError("לא ניתן להשלים את ההרשמה כרגע. נסו שוב.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="registration-surface registration-form-page min-h-screen px-4 py-12" data-registration-role="parent" dir="rtl">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/register"
          className="mb-6 inline-block text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          ← חזרה לבחירת סוג ההרשמה
        </Link>

        <div className="registration-form-grid grid items-start gap-7 lg:grid-cols-[0.9fr_1.1fr]">
        <RegistrationIntro role="parent" />
        <div className="registration-form-card rounded-[2rem] bg-white p-6 shadow-xl ring-1 ring-cyan-100 sm:p-8">
          <div className="registration-form-heading mb-7">

            <h1 className="text-3xl font-bold text-slate-900">
              הרשמת הורה
            </h1>

            <p className="mt-3 text-slate-600">
              הצטרפו לקהילת MentorLink ומצאו חונך שמתאים לילד שלכם.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="phone" className="mb-2 block text-base font-extrabold text-slate-900">מספר טלפון</label>
              <input id="phone" type="tel" dir="ltr" value={phone} onChange={(event) => setPhone(event.target.value)} required autoComplete="tel" placeholder="050-0000000" className="w-full rounded-xl border-2 border-slate-500 bg-white px-4 py-3 text-left text-base font-semibold text-slate-950 placeholder:text-slate-500 outline-none transition focus:border-blue-700 focus:ring-4 focus:ring-blue-100" />
              <p className="mt-2 text-sm font-medium text-slate-700">המספר יוצג רק לחונך שאליו פניתם או לפעילות שאליה נרשמתם.</p>
            </div>

            <div>
              <label
                htmlFor="firstName"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                שם פרטי
              </label>

              <input
                id="firstName"
                type="text"
                value={firstName}
                onChange={(event) => setFirstName(event.target.value)}
                required
                autoComplete="given-name"
                className="w-full rounded-xl border-2 border-slate-500 bg-white px-4 py-3 font-semibold text-slate-950 outline-none transition focus:border-blue-700 focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <div>
              <label
                htmlFor="lastName"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                שם משפחה
              </label>

              <input
                id="lastName"
                type="text"
                value={lastName}
                onChange={(event) => setLastName(event.target.value)}
                required
                autoComplete="family-name"
                className="w-full rounded-xl border-2 border-slate-500 bg-white px-4 py-3 font-semibold text-slate-950 outline-none transition focus:border-blue-700 focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                כתובת אימייל
              </label>

              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                autoComplete="email"
                className="w-full rounded-xl border-2 border-slate-500 bg-white px-4 py-3 font-semibold text-slate-950 outline-none transition focus:border-blue-700 focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                סיסמה
              </label>

              <PasswordInput
                id="password"
                ariaLabel="סיסמה"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                minLength={6}
                autoComplete="new-password"
                className="w-full"
              />

              <p className="mt-2 text-xs text-slate-500">
                הסיסמה חייבת להכיל לפחות 6 תווים.
              </p>
            </div>

            {error && (
              <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {verification && <SignupVerificationHelp key={verification.email} {...verification} />}

            <button
              type="submit"
              disabled={loading}
              className="registration-submit w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "מבצע הרשמה..." : "הצטרפו לקהילת MentorLink"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            כבר רשומים?{" "}
            <Link
              href="/login"
              className="font-semibold text-blue-600 hover:text-blue-700"
            >
              התחברו כאן
            </Link>
          </p>
        </div></div>
      </div>
      <div id="registration-help"><RegistrationSupport compact /></div>
    </main>
  );
}

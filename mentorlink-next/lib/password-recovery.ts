import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

export async function sendPasswordRecoveryLink(client: SupabaseClient, email: string) {
  const normalized = email.trim().toLowerCase();
  const siteUrl = "https://mentorlink.co.il";
  const redirectTo = `${siteUrl}/auth/callback?flow=password_recovery`;

  const generated = await client.auth.admin.generateLink({
    type: "recovery",
    email: normalized,
    options: { redirectTo },
  });

  const actionLink = generated.data.properties?.action_link;
  if (generated.error || !actionLink) {
    throw generated.error ?? new Error("Unable to create password recovery link");
  }

  await sendRecoveryEmail(normalized, actionLink);
}

async function sendRecoveryEmail(to: string, actionLink: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !from) throw new Error("Password recovery email is not configured");
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      reply_to: "mentorlink.project@gmail.com",
      to: [to],
      subject: "איפוס סיסמה ב־MentorLink",
      html: `<div dir="rtl" style="font-family:Arial,sans-serif;max-width:560px;margin:auto"><img src="https://www.mentorlink.co.il/mentorlink-logo.png" alt="MentorLink" width="140" style="display:block;max-width:140px;height:auto;margin:0 auto 24px" /><h1>איפוס סיסמה</h1><p>התקבלה בקשה לבחור סיסמה חדשה לחשבון MentorLink.</p><p><a href="${escapeAttribute(actionLink)}" style="display:inline-block;background:#1d4ed8;color:#fff;text-decoration:none;padding:12px 20px;border-radius:10px;font-weight:700">בחירת סיסמה חדשה</a></p><p style="color:#64748b">אם לא ביקשתם לאפס את הסיסמה, אפשר להתעלם מהמייל.</p></div>`,
    }),
  });
  if (!response.ok) throw new Error("Unable to send password recovery email");
}

function escapeAttribute(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character] ?? character);
}

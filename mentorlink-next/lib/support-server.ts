import "server-only";
import { createHmac } from "node:crypto";
import { createSupabaseAdmin } from "./supabase-admin";
import { createSupabaseServerAuth } from "./supabase-server-auth";
import { shortText, validEmail } from "./support-core";

export const supportDb = createSupabaseAdmin;
export const THREAD_FIELDS = "id,user_id,name,email,phone,category,status,updated_at,user_unread";
export const MESSAGE_FIELDS = "id,sender,body,created_at,delivery";
export function supportJson(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}
export async function supportBody(request: Request): Promise<Record<string, unknown>> {
  const raw = await request.text();
  if (raw.length > 20000) throw new Error("invalid body");
  const body: unknown = JSON.parse(raw);
  if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("invalid body");
  return body as Record<string, unknown>;
}
export async function supportUser(request: Request) {
  const header = request.headers.get("authorization");
  if (!header) return null;
  const token = header.match(/^Bearer (.+)$/i)?.[1];
  if (!token) throw new Error("unauthorized");
  const { data, error } = await createSupabaseServerAuth().auth.getUser(token);
  if (error || !data.user?.email_confirmed_at || !data.user.email) throw new Error("unauthorized");
  return data.user;
}
export async function supportRate(request: Request, identity: string, limit: number) {
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret) throw new Error("configuration");
  const ip = request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const db = supportDb();
  // Vercel's trusted forwarding header and a separate identity bucket.
  for (const [key, max] of [[`ip:${ip}`, 40], [`identity:${identity}`, limit]] as const) {
    const digest = createHmac("sha256", secret).update(key).digest("hex");
    const r = await db.rpc("support_take_rate_limit", { p_key: digest, p_limit: max });
    if (r.error) throw r.error;
    if (!r.data) return false;
  }
  return true;
}
export async function deliverGuestReply(threadId: string, messageId: string) {
  const db = supportDb();
  const [thread, message] = await Promise.all([
    db.from("support_threads").select("email,user_id").eq("id", threadId).single(),
    db.from("support_messages").select("body,delivery,sender").eq("id", messageId).eq("thread_id", threadId).single(),
  ]);
  if (thread.error || message.error || thread.data.user_id || message.data.sender !== "admin" || !["pending","failed"].includes(message.data.delivery)) return false;
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  let delivered = false;
  if (apiKey && from && validEmail(thread.data.email)) {
    try {
      const result = await fetch("https://api.resend.com/emails", {
        method: "POST", headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", "Idempotency-Key": `support-${messageId}` },
        body: JSON.stringify({ from, to: [thread.data.email], reply_to: "mentorlink.project@gmail.com", subject: "מענה לפנייה שלך | MentorLink", text: `${shortText(message.data.body,4000)}\n\nMentorLink | מנטורלינק\nhttps://www.mentorlink.co.il/contact` }),
      });
      delivered = result.ok;
    } catch { /* record failure, do not report delivery */ }
  }
  const update = await db.from("support_messages").update({ delivery: delivered ? "sent" : "failed" }).eq("id", messageId).neq("delivery", "sent");
  if (update.error) throw update.error;
  return delivered;
}

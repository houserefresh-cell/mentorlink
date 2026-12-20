import { shortText, validCategory, validEmail, validUuid } from "@/lib/support-core";
import { supportDb, supportUser, supportJson, supportBody, supportRate, THREAD_FIELDS, MESSAGE_FIELDS } from "@/lib/support-server";

export async function GET(request: Request) {
  try {
    const user = await supportUser(request);
    if (!user) return supportJson({ error: "נדרש להתחבר" }, 401);
    const db = supportDb();
    const id = new URL(request.url).searchParams.get("id");
    if (id && !validUuid(id)) return supportJson({error:"פנייה לא נמצאה"},404);
    if (id) {
      const thread = await db.from("support_threads").select(THREAD_FIELDS).eq("user_id",user.id).eq("id", id).maybeSingle();
      if (thread.error) throw thread.error;
      if (!thread.data) return supportJson({error:"פנייה לא נמצאה"},404);
      const messages = await db.from("support_messages").select(MESSAGE_FIELDS).eq("thread_id",id).order("created_at").limit(500);
      if (messages.error) throw messages.error;
      return supportJson({thread:{...thread.data,messages:messages.data}});
    }
    const rows = await db.from("support_threads").select(THREAD_FIELDS).eq("user_id",user.id).order("updated_at",{ascending:false}).limit(100);
    if (rows.error) throw rows.error;
    const unread = await db.from("support_threads").select("id",{count:"exact",head:true}).eq("user_id",user.id).eq("user_unread",true);
    if (unread.error) throw unread.error;
    return supportJson({threads:rows.data,unreadCount:unread.count ?? 0});
  } catch { return supportJson({error:"לא ניתן לטעון פניות כרגע"},500); }
}
export async function POST(request: Request) {
  let user;
  try { user = await supportUser(request); } catch { return supportJson({error:"יש להתחבר מחדש"},401); }
  try {
    const body = await supportBody(request);
    const message = shortText(body.message,4001);
    if (body.website || !message || message.length > 4000) return supportJson({error:"יש למלא הודעה תקינה"},400);
    const email = user?.email?.trim().toLowerCase() || shortText(body.email,255).toLowerCase();
    if (!validEmail(email)) return supportJson({error:"יש למלא כתובת אימייל תקינה"},400);
    const db = supportDb();
    if (!await supportRate(request,user?.id ?? email,user ? 20 : 5)) return supportJson({error:"הגיעו יותר מדי פניות. נסו שוב בעוד זמן מה."},429);
    if (body.threadId) {
      if (!user || !validUuid(body.threadId)) return supportJson({error:"פנייה לא נמצאה"},404);
      const result = await db.rpc("support_append_message",{p_thread:body.threadId,p_user:user.id,p_sender:"user",p_body:message});
      if (result.error?.code==="P0002") return supportJson({error:"פנייה לא נמצאה"},404);
      if (result.error) throw result.error;
      return supportJson({id:body.threadId});
    }
    const name = shortText(body.name,121);
    if (!name || name.length>120 || !validCategory(body.category)) return supportJson({error:"יש למלא שם ונושא"},400);
    const result = await db.rpc("support_create_thread",{p_user:user?.id??null,p_name:name,p_email:email,p_phone:shortText(body.phone,40)||null,p_category:body.category,p_sender:"user",p_body:message});
    if (result.error) throw result.error;
    return supportJson({id:result.data},201);
  } catch { return supportJson({error:"הפנייה לא נשמרה. נסו שוב."},500); }
}
export async function PATCH(request: Request) {
  try {
    const user = await supportUser(request);
    if (!user) return supportJson({error:"נדרש להתחבר"},401);
    const body = await supportBody(request);
    if (!validUuid(body.id) || typeof body.updatedAt !== "string") return supportJson({error:"בקשה לא תקינה"},400);
    const r = await supportDb().from("support_threads").update({user_unread:false}).eq("id",body.id).eq("user_id",user.id).eq("updated_at",body.updatedAt);
    if(r.error) throw r.error;
    return supportJson({success:true});
  } catch { return supportJson({error:"לא ניתן לעדכן"},500); }
}

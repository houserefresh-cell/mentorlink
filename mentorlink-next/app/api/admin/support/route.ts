import { authorizeAdministrator, AdminAuthorizationError } from "@/lib/admin-authorization";
import { shortText, validCategory, validEmail, validUuid } from "@/lib/support-core";
import { deliverGuestReply, supportDb, supportJson, supportBody, THREAD_FIELDS, MESSAGE_FIELDS } from "@/lib/support-server";

function failure(error: unknown) {
  return supportJson({error: error instanceof AdminAuthorizationError ? "אין הרשאת מנהל" : "לא ניתן להשלים את הפעולה כרגע"},error instanceof AdminAuthorizationError ? error.status : 500);
}
export async function GET(request: Request) {
  try {
    await authorizeAdministrator(request.headers.get("authorization"));
    const db = supportDb();
    const url = new URL(request.url);
    const id = url.searchParams.get("id");
    if (id) {
      if (!validUuid(id)) return supportJson({error:"פנייה לא נמצאה"},404);
      const [thread,messages]=await Promise.all([
        db.from("support_threads").select(`${THREAD_FIELDS},admin_note`).eq("id",id).maybeSingle(),
        db.from("support_messages").select(MESSAGE_FIELDS).eq("thread_id",id).order("created_at").limit(500),
      ]);
      if(thread.error||messages.error) throw new Error("load");
      if(!thread.data) return supportJson({error:"פנייה לא נמצאה"},404);
      return supportJson({thread:{...thread.data,messages:messages.data}});
    }
    const q = shortText(url.searchParams.get("q"),100);
    const status = url.searchParams.get("status");
    const page = Math.max(0,Math.min(10000,Number(url.searchParams.get("page"))||0));
    let query=db.from("support_threads").select(THREAD_FIELDS,{count:"exact"}).order("updated_at",{ascending:false}).range(page*50,page*50+49);
    if(status==="new"||status==="waiting"||status==="closed") query=query.eq("status",status);
    if(q) {
      // PostgREST filter syntax: restrict search metacharacters.
      const safe=q.replace(/[^\p{L}\p{N}@._+ -]/gu,"").trim();
      if(safe) query=query.or(`name.ilike.%${safe}%,email.ilike.%${safe}%`);
    }
    const rows=await query;
    if(rows.error) throw rows.error;
    return supportJson({threads:rows.data,total:rows.count??0});
  } catch(error) { return failure(error); }
}
export async function POST(request: Request) {
  try {
    await authorizeAdministrator(request.headers.get("authorization"));
    const body=await supportBody(request);
    const db=supportDb();
    if(body.action==="retry") {
      if(!validUuid(body.threadId)||!validUuid(body.messageId)) return supportJson({error:"בקשה לא תקינה"},400);
      return supportJson({delivered:await deliverGuestReply(body.threadId,body.messageId)});
    }
    const message=shortText(body.message,4001);
    if(!message||message.length>4000) return supportJson({error:"יש למלא הודעה"},400);
    let id: string;
    let messageId: string;
    if(body.threadId) {
      if(!validUuid(body.threadId)) return supportJson({error:"פנייה לא נמצאה"},404);
      id=body.threadId;
      const r=await db.rpc("support_append_message",{p_thread:id,p_user:null,p_sender:"admin",p_body:message});
      if(r.error?.code==="P0002") return supportJson({error:"פנייה לא נמצאה"},404);
      if(r.error) throw r.error;
      messageId=r.data as string;
    } else {
      let userId: string|null=null;
      let email=shortText(body.email,255).toLowerCase();
      let name=shortText(body.name,120)||email;
      if(body.userId) {
        if(!validUuid(body.userId)) return supportJson({error:"משתמש לא נמצא"},404);
        const result=await db.auth.admin.getUserById(body.userId);
        const user=result.data?.user;
        if(result.error||!user?.email) return supportJson({error:"משתמש לא נמצא"},404);
        email=user.email;
        name=[user.user_metadata?.first_name,user.user_metadata?.last_name].filter(v=>typeof v==="string").join(" ").slice(0,120)||email;
        if(user.email_confirmed_at) userId=user.id;
      }
      if(!validEmail(email)||!validCategory(body.category)) return supportJson({error:"יש למלא כתובת ונושא"},400);
      const r=await db.rpc("support_create_thread",{p_user:userId,p_name:name,p_email:email,p_phone:null,p_category:body.category,p_sender:"admin",p_body:message});
      if(r.error) throw r.error;
      id=r.data as string;
      const first=await db.from("support_messages").select("id").eq("thread_id",id).single();
      if(first.error) throw first.error;
      messageId=first.data.id;
    }
    const t=await db.from("support_threads").select("user_id").eq("id",id).single();
    if(t.error) throw t.error;
    const delivered=t.data.user_id ? null : await deliverGuestReply(id,messageId);
    return supportJson({id,delivered});
  } catch(error) { return failure(error); }
}
export async function PATCH(request: Request) {
  try {
    await authorizeAdministrator(request.headers.get("authorization"));
    const body=await supportBody(request);
    if(!validUuid(body.id)) return supportJson({error:"בקשה לא תקינה"},400);
    const changes: Record<string,unknown>={};
    if(body.status==="new"||body.status==="waiting"||body.status==="closed") changes.status=body.status;
    if(typeof body.note==="string") changes.admin_note=shortText(body.note,4000);
    if(!Object.keys(changes).length) return supportJson({error:"בקשה לא תקינה"},400);
    const r=await supportDb().from("support_threads").update(changes).eq("id",body.id).select("id").maybeSingle();
    if(r.error) throw r.error;
    if(!r.data) return supportJson({error:"פנייה לא נמצאה"},404);
    return supportJson({success:true});
  } catch(error) { return failure(error); }
}

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validEmail,validCategory,validUuid,shortText } from "./support-core.ts";
import { isPrivateSignupError,SIGNUP_EMAIL_MESSAGE } from "./signup-email-copy.ts";
const read=(p:string)=>readFileSync(new URL(p,import.meta.url),"utf8");
test("contact inputs reject malformed identifiers and prototype category keys",()=>{
 assert.equal(validEmail("guest@example.com"),true);assert.equal(validEmail("a\nb@example.com"),false);
 assert.equal(validCategory("registration"),true);assert.equal(validCategory("__proto__"),false);
 assert.equal(validUuid("invalid"),false);assert.equal(shortText("  abc  ",2),"ab");
});
test("account enumeration sensitive signup failures share generic copy",()=>{
 assert.equal(isPrivateSignupError("user_already_exists"),true);
 assert.equal(isPrivateSignupError("over_email_send_rate_limit"),true);
 assert.equal(isPrivateSignupError("weak_password"),false);
 assert.doesNotMatch(SIGNUP_EMAIL_MESSAGE,/החשבון נוצר|נשלח אליך/);
});
test("support database objects are protected from public clients",()=>{
 const sql=read("../supabase/migrations/20261220021928_support_inbox.sql");
 for(const table of ["support_threads","support_messages","support_rate_limits"])assert.match(sql,new RegExp(`alter table public.${table} enable row level security`));
 assert.match(sql,/revoke all on public.support_threads, public.support_messages, public.support_rate_limits from public, anon, authenticated/);
 assert.match(sql,/t.user_id is distinct from p_user/);
 assert.doesNotMatch(sql,/security definer/i);
});
test("internal notes stay out of the user payload and ownership enforced",()=>{
 const user=read("../app/api/support/route.ts"),admin=read("../app/api/admin/support/route.ts");
 assert.doesNotMatch(user,/admin_note/);
 assert.match(user,/\.eq\("user_id",user.id\)/);
 assert.equal((admin.match(/await authorizeAdministrator\(/g)||[]).length,3);
 assert.match(user,/supportRate\(/);
});

test("contact opens as an in-place modal and keeps standalone email links working", () => {
 const launcher=read("../app/_components/SupportLink.tsx");
 const standalone=read("../app/contact/page.tsx");
 assert.match(launcher,/dialog\.showModal\(\)/);
 assert.match(launcher,/onClose=\{onClosed\}/);
 assert.match(launcher,/dialogRef\.current\?\.close\(\)/);
 assert.match(launcher,/triggerRef\.current\?\.focus\(\)/);
 assert.doesNotMatch(launcher,/href=["']\/contact|router\.(push|replace)\(/);
 assert.match(launcher,/<SupportContactPanel\s*\/>/);
 assert.match(standalone,/<SupportContactPanel\s*\/>/);
 assert.match(standalone,/getDashboardPath\(data.session.user.id\)/);
});

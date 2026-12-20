export const SUPPORT_CATEGORIES = { registration: "הרשמה וחשבון", technical: "תקלה טכנית", meeting: "פגישה", activity: "פעילות", safety: "בטיחות ודיווח", other: "כללי" } as const;
export const SUPPORT_STATUSES = { new: "ממתין למענה", waiting: "נענה", closed: "סגור" } as const;
export type SupportCategory = keyof typeof SUPPORT_CATEGORIES;
export type SupportStatus = keyof typeof SUPPORT_STATUSES;
export type SupportMessage = { id: string; sender: "user"|"admin"; body: string; created_at: string; delivery: "internal"|"pending"|"sent"|"failed" };
export type SupportThread = { id: string; user_id: string|null; name: string; email: string; phone: string|null; category: SupportCategory; status: SupportStatus; updated_at: string; user_unread: boolean; admin_note?: string; messages?: SupportMessage[] };
export function shortText(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}
export function validEmail(value: string) {
  return value.length <= 254 && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(value);
}
export function validUuid(value: unknown): value is string {
  return typeof value === "string" && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(value);
}
export function validCategory(value: unknown): value is SupportCategory {
  return typeof value === "string" && Object.hasOwn(SUPPORT_CATEGORIES, value);
}

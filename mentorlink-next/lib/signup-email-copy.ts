// Supabase may return a successful, obfuscated response for an existing user.
// Never infer account creation or message delivery from that response.
export const SIGNUP_EMAIL_MESSAGE = "בקשת ההרשמה התקבלה. אם הכתובת מתאימה להרשמה וטרם אומתה, יישלח אליה מייל אימות. יש לאמת את הכתובת כדי להמשיך.";
export const RESEND_EMAIL_MESSAGE = "אם ניתן לשלוח אימות נוסף לכתובת זו, הוא יישלח. אם לא הגיע מייל, נסו שוב בהמשך או פנו למנהל.";
export function isPrivateSignupError(code: string | undefined) {
  return code === "user_already_exists" || code === "email_exists" || code === "email_address_not_authorized" || code === "over_email_send_rate_limit" || code === "over_request_rate_limit";
}

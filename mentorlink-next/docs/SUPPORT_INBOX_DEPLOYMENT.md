# MentorLink communications release

## Activation order
1. Confirm the remote project is **MentorLink**, not TEAM8, and confirm migration history.
2. Apply `20261220021928_support_inbox.sql` to that project only. Verify that anon/authenticated cannot access the tables or RPCs. Verify service-role operation and run database advisors.
3. Ensure the existing production Resend credentials and sender are configured for the MentorLink domain. No change to Supabase email confirmation or existing parental consent logic.
4. Deploy the branch and verify public contact submission, admin inbox and guest reply, registered user thread visibility and unread badge, administrator-initiated message from mentor/parent card, and cross-user denial. Check guest email provider logs and actual inbox reception. Do not use real children’s data for tests.
5. Verify the existing mentor directory, activities, and availability independently after deployment.

## Scope and limitations
- Internal notes are deliberately excluded from every user API response.
- Guest email is self-entered and not proof of identity; never include confidential account/child information in a guest reply. Guest email replies use the dedicated project Gmail Reply-To; they do not automatically import further email replies into the web inbox.
- The fixed contact button includes an internal unread indicator. Guest replies report provider acceptance or failure (not confirmed mailbox delivery).
- User conversations are limited to 100 latest threads; message view currently reads up to 500 messages per thread. Administrator list uses 50-row pages.
- Attachments, importing inbound mail, and bulk messaging are not enabled. They need dedicated security/retention testing.
- All three existing Resend application email paths use the original logo and the dedicated Reply-To. Supabase-managed auth templates and domain inbound mail routing are separately configured, not changed by this release.
- Rate limiting uses database-atomic hourly buckets (IP and account/email). Add monitoring and retention cleanup before high-volume public rollout.
- Existing tests: 312/345 passed before the change, 316/349 after the change, identical 33 existing failures. New focused tests passed. Local production build completed using dummy database values; live end-to-end validation remains required.

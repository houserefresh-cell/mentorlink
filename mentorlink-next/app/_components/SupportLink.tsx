"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { supabase } from "@/lib/supabase";
import SupportContactPanel from "./SupportContactPanel";

function SupportLauncher() {
  const [count, setCount] = useState(0);
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let active = true;
    async function refresh() {
      try {
        const { data } = await supabase.auth.getSession();
        if (!data.session) { if (active) setCount(0); return; }
        const r = await fetch("/api/support", {
          headers: { Authorization: `Bearer ${data.session.access_token}` },
          cache: "no-store",
        });
        if (r.ok) {
          const body = await r.json();
          if (active) setCount(body.unreadCount ?? 0);
        }
      } catch { /* Contact remains available. */ }
    }
    void refresh();
    const timer = setInterval(refresh, 60000);
    return () => { active = false; clearInterval(timer); };
  }, [open]);

  useEffect(() => {
    if (!open || !dialogRef.current) return;
    const dialog = dialogRef.current;
    if (!dialog.open) dialog.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [open]);

  function onClosed() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        dir="rtl"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={count ? `פנייה למנהל, ${count} הודעות חדשות` : "פנייה למנהל"}
        className="fixed bottom-4 left-4 z-40 inline-flex items-center gap-2 rounded-full bg-blue-700 px-4 py-3 text-sm font-black text-white shadow-lg ring-2 ring-white hover:bg-blue-800"
      >
        פנייה למנהל {count > 0 && <span className="rounded-full bg-white px-2 text-blue-800">{count}</span>}
      </button>
      {open && (
        <dialog
          ref={dialogRef}
          onClose={onClosed}
          dir="rtl"
          aria-labelledby="support-dialog-title"
          className="fixed inset-0 m-auto max-h-[calc(100dvh-1rem)] w-[calc(100%-1rem)] max-w-3xl overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl backdrop:bg-slate-950/55 sm:max-h-[calc(100dvh-3rem)] sm:w-[calc(100%-3rem)]"
        >
          <div className="flex max-h-[calc(100dvh-1rem)] flex-col sm:max-h-[calc(100dvh-3rem)]">
            <header className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 p-4 sm:px-6">
              <h2 id="support-dialog-title" className="text-lg font-black sm:text-2xl">פנייה למנהל MentorLink</h2>
              <button type="button" autoFocus onClick={() => dialogRef.current?.close()} aria-label="סגירת חלון הפנייה" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-2xl font-bold leading-none text-slate-700 hover:bg-slate-200">×</button>
            </header>
            <div className="min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-6">
              <SupportContactPanel />
            </div>
          </div>
        </dialog>
      )}
    </>
  );
}

export default function SupportLink() {
  const pathname = usePathname();
  if (pathname.startsWith("/dashboard/admin") || pathname === "/contact") return null;
  return <SupportLauncher key={pathname} />;
}

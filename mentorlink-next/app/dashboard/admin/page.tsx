"use client";

import { useEffect, useState } from "react";
import { AdminOverview, type Summary, type AttentionCard } from "./_components/AdminOverview";
import { supabase } from "@/lib/supabase";

export default function AdminControlCenterPage() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [attention, setAttention] = useState<AttentionCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const session = (await supabase.auth.getSession()).data.session;
        const response = await fetch("/api/admin/control-center", {
          headers: { Authorization: `Bearer ${session?.access_token ?? ""}` },
          cache: "no-store",
        });
        const body = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(body.error ?? "לא ניתן לטעון את לוח הבקרה.");
        }
        if (!active) return;
        setSummary(body.summary ?? null);
        setAttention(body.attention ?? []);
      } catch (reason) {
        if (active) {
          const message = reason instanceof Error ? reason.message : "Request failed";
          if (message === "AUTHENTICATION_REQUIRED") return window.location.replace("/login");
          setError(message);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => { active = false; };
  }, []);

  return <AdminOverview summary={summary} attention={attention} loading={loading} error={error}/>;
}

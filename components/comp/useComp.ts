"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";
import { useAuth } from "@/context/AuthContext";
import type { CompPublic, ResultRow, StartRow } from "@/lib/competition";

export interface CompData {
  comp: CompPublic | null;
  starts: StartRow[];
  results: ResultRow[];
  /** Server clock minus this browser's clock, in ms. */
  clockOffset: number;
  loading: boolean;
  notFound: boolean;
  error: string | null;
  reload: () => Promise<void>;
}

/**
 * The public view of one competition: what comp_public, comp_start_list and
 * comp_results return for its slug. Re-reads when the signed-in user changes,
 * because comp_public reports the caller's own roles.
 */
export function useComp(slug: string): CompData {
  const { user, loading: authLoading } = useAuth();
  const [comp, setComp] = useState<CompPublic | null>(null);
  const [starts, setStarts] = useState<StartRow[]>([]);
  const [results, setResults] = useState<ResultRow[]>([]);
  const [clockOffset, setClockOffset] = useState(0);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!isSupabaseConfigured) { setLoading(false); return; }
    const sent = Date.now();
    const [c, s, r] = await Promise.all([
      supabase.rpc("comp_public", { p_slug: slug }),
      supabase.rpc("comp_start_list", { p_slug: slug }),
      supabase.rpc("comp_results", { p_slug: slug }),
    ]);
    const err = c.error ?? s.error ?? r.error;
    if (err) { setError(err.message); setLoading(false); return; }
    const data = c.data as CompPublic | null;
    setNotFound(!data);
    setComp(data);
    if (data) {
      const mid = (sent + Date.now()) / 2;
      setClockOffset(new Date(data.server_now).getTime() - mid);
    }
    setStarts((s.data as StartRow[]) ?? []);
    setResults((r.data as ResultRow[]) ?? []);
    setError(null);
    setLoading(false);
  }, [slug]);

  useEffect(() => {
    if (authLoading) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loads remote data on mount / sign-in
    void reload();
  }, [reload, authLoading, user?.id]);

  return { comp, starts, results, clockOffset, loading, notFound, error, reload };
}

/** The current time, re-rendering every `everyMs`, plus an optional offset (e.g. the server clock's). */
export function useNow(everyMs: number, offsetMs = 0): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), everyMs);
    return () => clearInterval(t);
  }, [everyMs]);
  return now + offsetMs;
}

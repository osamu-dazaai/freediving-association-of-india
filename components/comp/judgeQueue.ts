"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

/** The arguments of judge_result(), as the judge console sends them. */
export interface JudgeArgs {
  p_session: string; p_entry: string; p_offset: number; p_rp: number | null; p_dq: string | null;
  p_turn: number; p_pull: number; p_grab: number; p_lanyard: boolean; p_tag: boolean; p_note: string;
}

const KEY = "fai_judge_queue";

function read(): JudgeArgs[] {
  try { return JSON.parse(window.localStorage.getItem(KEY) ?? "[]") as JudgeArgs[]; } catch { return []; }
}
function write(q: JudgeArgs[]) { window.localStorage.setItem(KEY, JSON.stringify(q)); }

/** A failed fetch (no network), as opposed to the database refusing the call. */
function isNetworkError(e: { message?: string } | null): boolean {
  return !!e && /fetch|network|load failed/i.test(e.message ?? "");
}

/**
 * Pool WiFi drops. A judgment that cannot reach the server is kept in this
 * browser (newest per athlete wins) and resent when the connection returns.
 * A refusal from the database is not queued: it is shown to the judge.
 */
export function useJudgeQueue(onSynced: () => void) {
  const [pending, setPending] = useState(0);

  const flush = useCallback(async () => {
    const q = read();
    if (q.length === 0) { setPending(0); return; }
    const left: JudgeArgs[] = [];
    let sent = 0;
    for (const args of q) {
      const { error } = await supabase.rpc("judge_result", args);
      if (error && isNetworkError(error)) left.push(args);
      else sent++;
    }
    write(left);
    setPending(left.length);
    if (sent > 0) onSynced();
  }, [onSynced]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reads the stored queue on mount
    void flush();
    const t = setInterval(() => void flush(), 15_000);
    const on = () => void flush();
    window.addEventListener("online", on);
    return () => { clearInterval(t); window.removeEventListener("online", on); };
  }, [flush]);

  /** Send now; on a network failure keep it for later. Returns the database's refusal, if any. */
  const submit = useCallback(async (args: JudgeArgs): Promise<{ queued: boolean; error: string | null; data: unknown }> => {
    const { data, error } = await supabase.rpc("judge_result", args);
    if (error && isNetworkError(error)) {
      const q = read().filter((a) => !(a.p_session === args.p_session && a.p_entry === args.p_entry));
      write([...q, args]);
      setPending(q.length + 1);
      return { queued: true, error: null, data: null };
    }
    return { queued: false, error: error ? error.message : null, data };
  }, []);

  return { pending, submit };
}

import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth";
import type { Wallet, Meeting, Tx } from "@/lib/types";

export function useWallet() {
  const { session } = useAuth();
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    if (!session?.user) return;
    const { data } = await supabase.from("wallets").select("*").eq("user_id", session.user.id).single();
    setWallet(data as Wallet); setLoading(false);
  }, [session]);
  useEffect(() => { load(); }, [load]);
  return { wallet, loading, reload: load };
}

export function useMeetings() {
  const { session } = useAuth();
  const [meetings, setMeetings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    if (!session?.user) return;
    const { data } = await supabase.from("meetings").select("*").order("created_at", { ascending: false });
    const list = (data || []) as Meeting[];
    // fetch counterpart names
    const ids = Array.from(new Set(list.flatMap((m) => [m.business_id, m.individual_id])));
    const { data: profs } = await supabase.from("profiles").select("id, full_name, avatar_url").in("id", ids.length ? ids : ["00000000-0000-0000-0000-000000000000"]);
    const map = Object.fromEntries((profs || []).map((p) => [p.id, p]));
    setMeetings(list.map((m) => ({ ...m, business: map[m.business_id], individual: map[m.individual_id] })));
    setLoading(false);
  }, [session]);
  useEffect(() => { load(); }, [load]);
  return { meetings, loading, reload: load };
}

export function useLedger() {
  const { session } = useAuth();
  const [txs, setTxs] = useState<Tx[]>([]);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    if (!session?.user) return;
    const { data } = await supabase.from("ledger_transactions").select("*").order("created_at", { ascending: false }).limit(100);
    setTxs((data || []) as Tx[]); setLoading(false);
  }, [session]);
  useEffect(() => { load(); }, [load]);
  return { txs, loading, reload: load };
}

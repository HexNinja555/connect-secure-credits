import { supabase } from "@/lib/supabase";

export async function callLedger(action: string, payload: Record<string, any> = {}) {
  const { data, error } = await supabase.functions.invoke("ledger", {
    body: { action, ...payload },
  });
  if (error) throw error;
  if (data?.error) throw new Error(data.error);
  return data;
}

export async function submitReview(meeting_id: string, rating: number, comment: string) {
  const { data, error } = await supabase.functions.invoke("reviews", {
    body: { meeting_id, rating, comment },
  });
  if (error) throw error;
  if (data?.error) throw new Error(data.error);
  return data;
}

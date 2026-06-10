export type Role = "individual" | "business" | "admin";

export interface Profile {
  id: string;
  role: Role;
  status: "active" | "suspended" | "pending_onboarding";
  email: string | null;
  full_name: string | null;
  avatar_url: string | null;
}

export interface IndividualProfile {
  id: string;
  title?: string;
  location?: string;
  industry?: string;
  skills?: string[];
  experience_level?: string;
  bio?: string;
  rate_credits?: number;
  timezone?: string;
  website?: string;
  rating?: number;
  completed_meetings?: number;
  availability_status?: string;
  full_name?: string;
  avatar_url?: string;
}

export interface Wallet {
  user_id: string;
  available_balance: number;
  escrow_balance: number;
  earned_balance: number;
  pending_escrow: number;
  pending_payout: number;
  total_spent: number;
  total_paid_out: number;
}

export interface Meeting {
  id: string;
  business_id: string;
  individual_id: string;
  scheduled_at: string;
  duration_min: number;
  fee_credits: number;
  status: string;
  escrow_status: string;
  business_confirmed: boolean;
  individual_confirmed: boolean;
  topic?: string;
  created_at: string;
}

export interface Tx {
  id: string;
  type: string;
  amount: number;
  note: string;
  balance_field?: string;
  created_at: string;
  meeting_id?: string;
}

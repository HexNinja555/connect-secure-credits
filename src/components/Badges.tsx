import React from "react";

const MAP: Record<string, { label: string; cls: string }> = {
  pending_acceptance: { label: "Pending Acceptance", cls: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400" },
  scheduled: { label: "Scheduled", cls: "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400" },
  declined: { label: "Declined", cls: "bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300" },
  cancelled: { label: "Cancelled", cls: "bg-slate-200 text-slate-600" },
  awaiting_confirmation: { label: "Awaiting Confirmation", cls: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400" },
  completed: { label: "Completed", cls: "bg-teal-100 text-teal-700 dark:bg-teal-500/15 dark:text-teal-400" },
  disputed: { label: "Disputed", cls: "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400" },
  refunded: { label: "Refunded", cls: "bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300" },
  // escrow
  held: { label: "Held", cls: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400" },
  released: { label: "Released", cls: "bg-teal-100 text-teal-700 dark:bg-teal-500/15 dark:text-teal-400" },
  split: { label: "Split", cls: "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-400" },
  // payout
  pending: { label: "Pending", cls: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400" },
  approved: { label: "Approved", cls: "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400" },
  paid: { label: "Paid", cls: "bg-teal-100 text-teal-700 dark:bg-teal-500/15 dark:text-teal-400" },
  rejected: { label: "Rejected", cls: "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400" },
  open: { label: "Open", cls: "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400" },
  resolved_released: { label: "Resolved · Released", cls: "bg-teal-100 text-teal-700" },
  resolved_refunded: { label: "Resolved · Refunded", cls: "bg-slate-200 text-slate-600" },
  resolved_split: { label: "Resolved · Split", cls: "bg-violet-100 text-violet-700" },
  active: { label: "Active", cls: "bg-teal-100 text-teal-700" },
  suspended: { label: "Suspended", cls: "bg-red-100 text-red-700" },
  pending_onboarding: { label: "Onboarding", cls: "bg-amber-100 text-amber-700" },
};

export function StatusBadge({ status }: { status: string }) {
  const m = MAP[status] || { label: status, cls: "bg-slate-200 text-slate-600" };
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${m.cls}`}>{m.label}</span>;
}

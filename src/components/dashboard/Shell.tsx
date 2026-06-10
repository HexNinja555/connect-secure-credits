import React, { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/lib/supabase";
import { Layers, LayoutDashboard, Search, Calendar, Wallet, Bell, LogOut, Users, ShieldAlert, BadgeDollarSign, Settings, Moon, Sun } from "lucide-react";

export interface NavItem { key: string; label: string; icon: any; }

export function navForRole(role?: string): NavItem[] {
  if (role === "admin") return [
    { key: "admin", label: "Overview", icon: LayoutDashboard },
    { key: "admin-users", label: "Users", icon: Users },
    { key: "admin-meetings", label: "Meetings", icon: Calendar },
    { key: "admin-disputes", label: "Disputes", icon: ShieldAlert },
    { key: "admin-payouts", label: "Payouts", icon: BadgeDollarSign },
  ];
  if (role === "business") return [
    { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { key: "directory", label: "Directory", icon: Search },
    { key: "meetings", label: "Meetings", icon: Calendar },
    { key: "wallet", label: "Wallet", icon: Wallet },
  ];
  return [
    { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { key: "meetings", label: "Meetings", icon: Calendar },
    { key: "wallet", label: "Earnings", icon: Wallet },
    { key: "settings", label: "Profile", icon: Settings },
  ];
}

export default function Shell({ view, setView, children }: { view: string; setView: (v: string) => void; children: React.ReactNode }) {
  const { profile, signOut } = useAuth();
  const items = navForRole(profile?.role);
  const [notifs, setNotifs] = useState<any[]>([]);
  const [bellOpen, setBellOpen] = useState(false);
  const [dark, setDark] = useState(document.documentElement.classList.contains("dark"));

  const loadNotifs = async () => {
    const { data } = await supabase.from("notifications").select("*").order("created_at", { ascending: false }).limit(15);
    setNotifs(data || []);
  };
  useEffect(() => { loadNotifs(); const t = setInterval(loadNotifs, 20000); return () => clearInterval(t); }, []);
  const unread = notifs.filter((n) => !n.read).length;
  const markRead = async () => { setBellOpen(!bellOpen); if (!bellOpen && unread) { await supabase.from("notifications").update({ read: true }).eq("read", false); loadNotifs(); } };

  const toggleDark = () => { document.documentElement.classList.toggle("dark"); setDark(!dark); };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex fixed inset-y-0 left-0 w-64 flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-lg px-6 h-16 border-b border-slate-200 dark:border-slate-800">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-blue-600 to-teal-500 text-white"><Layers className="h-4 w-4" /></span>
          LedgerMatch
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {items.map((it) => (
            <button key={it.key} onClick={() => setView(it.key)} className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${view === it.key ? "bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400" : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"}`}>
              <it.icon className="h-5 w-5" /> {it.label}
            </button>
          ))}
        </nav>
        <div className="p-3 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3 px-2 py-2">
            <div className="grid h-9 w-9 place-items-center rounded-full bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-200 text-sm font-semibold overflow-hidden">
              {profile?.avatar_url ? <img src={profile.avatar_url} className="h-full w-full object-cover" /> : (profile?.full_name?.[0] || "U")}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium text-slate-900 dark:text-white">{profile?.full_name || "User"}</div>
              <div className="text-xs text-slate-500 capitalize">{profile?.role}</div>
            </div>
          </div>
          <button onClick={signOut} className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"><LogOut className="h-4 w-4" /> Sign out</button>
        </div>
      </aside>

      {/* Main */}
      <div className="md:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur px-4 sm:px-6">
          <h1 className="text-lg font-semibold text-slate-900 dark:text-white capitalize">{items.find((i) => i.key === view)?.label || view}</h1>
          <div className="flex items-center gap-2">
            <button onClick={toggleDark} className="grid h-9 w-9 place-items-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300">{dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}</button>
            <div className="relative">
              <button onClick={markRead} className="relative grid h-9 w-9 place-items-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300">
                <Bell className="h-5 w-5" />
                {unread > 0 && <span className="absolute top-1 right-1 grid h-4 min-w-4 place-items-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">{unread}</span>}
              </button>
              {bellOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl bg-white dark:bg-slate-800 shadow-xl ring-1 ring-slate-200 dark:ring-slate-700 max-h-96 overflow-auto">
                  <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-700 font-semibold text-sm text-slate-900 dark:text-white">Notifications</div>
                  {notifs.length === 0 ? <div className="px-4 py-6 text-sm text-slate-500 text-center">No notifications yet</div> :
                    notifs.map((n) => (
                      <div key={n.id} className="px-4 py-3 border-b border-slate-50 dark:border-slate-700/50">
                        <div className="text-sm font-medium text-slate-900 dark:text-white">{n.title}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{n.body}</div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        </header>
        <main className="p-4 sm:p-6 pb-24 md:pb-6 max-w-7xl mx-auto">{children}</main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex">
        {items.slice(0, 5).map((it) => (
          <button key={it.key} onClick={() => setView(it.key)} className={`flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[10px] font-medium ${view === it.key ? "text-blue-600" : "text-slate-500"}`}>
            <it.icon className="h-5 w-5" /> {it.label}
          </button>
        ))}
      </nav>
    </div>
  );
}

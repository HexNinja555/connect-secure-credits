import React, { createContext, useContext, useState, useCallback } from "react";
import { CheckCircle2, XCircle, Info } from "lucide-react";

type T = { id: number; msg: string; kind: "success" | "error" | "info" };
const Ctx = createContext<{ toast: (m: string, k?: T["kind"]) => void }>({ toast: () => {} });
export const useToast = () => useContext(Ctx);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [list, setList] = useState<T[]>([]);
  const toast = useCallback((msg: string, kind: T["kind"] = "success") => {
    const id = Date.now() + Math.random();
    setList((l) => [...l, { id, msg, kind }]);
    setTimeout(() => setList((l) => l.filter((t) => t.id !== id)), 3500);
  }, []);
  return (
    <Ctx.Provider value={{ toast }}>
      {children}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 max-w-sm">
        {list.map((t) => (
          <div key={t.id} className="flex items-center gap-3 rounded-xl bg-white dark:bg-slate-800 shadow-lg ring-1 ring-slate-200 dark:ring-slate-700 px-4 py-3 animate-in slide-in-from-right">
            {t.kind === "success" && <CheckCircle2 className="h-5 w-5 text-teal-500" />}
            {t.kind === "error" && <XCircle className="h-5 w-5 text-red-500" />}
            {t.kind === "info" && <Info className="h-5 w-5 text-blue-500" />}
            <span className="text-sm text-slate-700 dark:text-slate-200">{t.msg}</span>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}

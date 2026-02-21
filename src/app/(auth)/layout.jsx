"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AuthLayout({ children }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.replace("/dashboard");
    }
  }, [user, loading, router]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-4">
      <div className="mb-6 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900/70 px-3 py-1 text-[11px] text-slate-400">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          Muhasebecin • Bulut Muhasebe SaaS
        </div>
      </div>
      <div className="w-full max-w-sm rounded-md border border-slate-800 bg-slate-950/80 p-6 shadow-lg">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <div className="text-sm font-semibold tracking-tight text-slate-50">
              Muhasebecin
            </div>
            <div className="text-[11px] text-slate-500">
              Finans & muhasebe kontrol paneli
            </div>
          </div>
          <Link
            href="https://firebase.google.com/"
            target="_blank"
            className="text-[10px] text-slate-500 hover:text-slate-300"
          >
            Firebase destekli
          </Link>
        </div>
        {children}
      </div>
      <p className="mt-4 text-center text-[11px] text-slate-500">
        Demo amaçlı kurumsal seviye bulut muhasebe arayüzü.
      </p>
    </div>
  );
}


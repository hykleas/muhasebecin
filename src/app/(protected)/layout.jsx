"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { AppShell } from "@/components/layout/AppShell";

export default function ProtectedLayout({ children }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) {
      const redirectTo = encodeURIComponent(pathname || "/dashboard");
      router.replace(`/auth/login?redirect=${redirectTo}`);
    }
  }, [user, loading, router, pathname]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-xs text-slate-500">
        Oturum doğrulanıyor...
      </div>
    );
  }

  return <AppShell>{children}</AppShell>;
}


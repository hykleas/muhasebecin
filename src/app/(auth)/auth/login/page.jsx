"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Label } from "@/components/ui/Label";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await signInWithEmailAndPassword(auth, email, password);
      const redirectTo = searchParams.get("redirect") || "/dashboard";
      router.replace(redirectTo);
    } catch (e) {
      setError("Giriş başarısız. Bilgileri kontrol edin.");
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <h1 className="text-sm font-semibold text-slate-50">
          Hesabınıza giriş yapın
        </h1>
        <p className="mt-1 text-[11px] text-slate-500">
          Gelir, gider, stok ve carilerinizi tek panelden yönetin.
        </p>
      </div>

      <div className="space-y-3">
        <div>
          <Label htmlFor="email">E-posta</Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />
        </div>
        <div>
          <Label htmlFor="password">Şifre</Label>
          <Input
            id="password"
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />
        </div>
      </div>

      {error && (
        <p className="text-[11px] font-medium text-red-400">{error}</p>
      )}

      <Button
        type="submit"
        disabled={loading}
        className="mt-1 h-9 w-full text-xs"
      >
        {loading ? "Giriş yapılıyor..." : "Giriş Yap"}
      </Button>

      <p className="pt-1 text-center text-[11px] text-slate-500">
        Hesabınız yok mu?{" "}
        <button
          type="button"
          onClick={() => router.push("/auth/register")}
          className="font-medium text-slate-200 hover:underline"
        >
          Hemen kayıt olun
        </button>
      </p>
    </form>
  );
}


"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Label } from "@/components/ui/Label";
import { collection, doc, setDoc } from "firebase/firestore";

export default function RegisterPage() {
  const router = useRouter();
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      const user = result.user;

      const companiesRef = collection(db, "Companies");
      const companyDoc = doc(companiesRef, user.uid);
      await setDoc(companyDoc, {
        id: user.uid,
        ownerId: user.uid,
        name: companyName || "Yeni Şirket",
        email,
        createdAt: new Date().toISOString()
      });

      router.replace("/dashboard");
    } catch (e) {
      setError("Kayıt başarısız. Bilgileri kontrol edin.");
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <h1 className="text-sm font-semibold text-slate-50">
          Yeni şirket hesabı oluşturun
        </h1>
        <p className="mt-1 text-[11px] text-slate-500">
          Tüm finansal hareketlerinizi tek bir bulut panelinde toplayın.
        </p>
      </div>

      <div className="space-y-3">
        <div>
          <Label htmlFor="company">Şirket Adı</Label>
          <Input
            id="company"
            value={companyName}
            onChange={e => setCompanyName(e.target.value)}
            placeholder="Örn: ABC Teknoloji A.Ş."
          />
        </div>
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
        {loading ? "Hesap oluşturuluyor..." : "Hesap Oluştur"}
      </Button>

      <p className="pt-1 text-center text-[11px] text-slate-500">
        Zaten hesabınız var mı?{" "}
        <button
          type="button"
          onClick={() => router.push("/auth/login")}
          className="font-medium text-slate-200 hover:underline"
        >
          Giriş yapın
        </button>
      </p>
    </form>
  );
}


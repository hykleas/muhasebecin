"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { ThemeToggle } from "./ThemeToggle";
import { Input } from "../ui/Input";
import { Badge } from "../ui/Badge";
import { useEffect, useState } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";

const navItems = [
  { href: "/dashboard", label: "Genel Bakış" },
  { href: "/dashboard/contacts", label: "Cari Yönetimi" },
  { href: "/dashboard/products", label: "Stok Yönetimi" },
  { href: "/dashboard/expenses", label: "Gider Takibi" },
  { href: "/dashboard/reports", label: "Raporlar" }
];

export function AppShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);

  async function handleLogout() {
    await signOut(auth);
    router.push("/auth/login");
  }

  useEffect(() => {
    let cancelled = false;

    async function runSearch() {
      if (!user || !searchTerm || searchTerm.length < 2) {
        setSearchResults([]);
        return;
      }

      setSearchLoading(true);

      try {
        const lower = searchTerm.toLowerCase();

        const contactsSnap = await getDocs(
          query(
            collection(db, "Contacts"),
            where("userId", "==", user.uid)
          )
        );

        const productsSnap = await getDocs(
          query(
            collection(db, "Products"),
            where("userId", "==", user.uid)
          )
        );

        if (cancelled) return;

        const contacts = contactsSnap.docs
          .map(d => ({ id: d.id, type: "contact", ...d.data() }))
          .filter(item => item.name?.toLowerCase().includes(lower));

        const products = productsSnap.docs
          .map(d => ({ id: d.id, type: "product", ...d.data() }))
          .filter(
            item =>
              item.name?.toLowerCase().includes(lower) ||
              item.sku?.toLowerCase().includes(lower)
          );

        setSearchResults([...contacts.slice(0, 5), ...products.slice(0, 5)]);
      } catch (e) {
        console.error(e);
      } finally {
        if (!cancelled) setSearchLoading(false);
      }
    }

    const handle = setTimeout(runSearch, 300);
    return () => {
      cancelled = true;
      clearTimeout(handle);
    };
  }, [searchTerm, user]);

  function handleResultClick(result) {
    setSearchResults([]);
    setSearchTerm("");
    if (result.type === "contact") {
      router.push(`/dashboard/contacts/${result.id}`);
    } else if (result.type === "product") {
      router.push(`/dashboard/products`);
    }
  }

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <aside className="hidden w-60 border-r border-slate-800 bg-slate-950/70 px-4 py-4 md:flex md:flex-col">
        <div className="flex items-center gap-2 px-1 pb-6">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-slate-900 text-xs font-semibold text-sky-400">
            MC
          </div>
          <div>
            <div className="text-sm font-semibold tracking-tight">
              Muhasebecin
            </div>
            <div className="text-[11px] text-slate-500">
              Cloud Accounting
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 text-sm">
          {navItems.map(item => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "bg-slate-900 text-slate-50"
                    : "text-slate-400 hover:bg-slate-900/60 hover:text-slate-100"
                }`}
              >
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-4 border-t border-slate-800 pt-3 text-xs text-slate-500">
          {user?.email}
        </div>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-slate-800 bg-slate-950/60 px-4 py-2.5">
          <div className="flex flex-1 items-center gap-2">
            <div className="relative w-full max-w-md">
              <Input
                placeholder="Global arama: ürün, cari..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="h-9 bg-slate-950/60 text-xs"
              />
              {searchLoading && (
                <div className="pointer-events-none absolute inset-y-0 right-2 flex items-center text-[10px] text-slate-500">
                  Ara...
                </div>
              )}
              {searchResults.length > 0 && (
                <div className="absolute z-20 mt-1 w-full rounded-md border border-slate-800 bg-slate-950 text-xs shadow-lg">
                  <ul className="max-h-64 divide-y divide-slate-800 overflow-y-auto">
                    {searchResults.map(result => (
                      <li
                        key={`${result.type}-${result.id}`}
                        className="cursor-pointer px-2.5 py-1.5 hover:bg-slate-900"
                        onClick={() => handleResultClick(result)}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <div className="truncate text-[11px] font-medium">
                              {result.name}
                            </div>
                            {result.type === "product" && result.sku && (
                              <div className="truncate text-[10px] text-slate-500">
                                SKU: {result.sku}
                              </div>
                            )}
                          </div>
                          <Badge variant="default">
                            {result.type === "product" ? "STOK" : "CARİ"}
                          </Badge>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              onClick={handleLogout}
              className="rounded-md border border-slate-800 bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:bg-slate-800"
            >
              Çıkış
            </button>
          </div>
        </header>

        <main className="flex-1 bg-slate-950/90 px-3 py-4 md:px-6 md:py-6">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}


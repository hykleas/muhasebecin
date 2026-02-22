'use client';

import { useState, useEffect, useRef } from 'react';
import { Search, Sun, Moon, X } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { useRouter } from 'next/navigation';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';
import { useAuth } from '@/contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

interface SearchResult {
  id: string;
  type: 'cari' | 'stok';
  label: string;
  sub: string;
}

export default function TopBar() {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!searchTerm.trim() || !user) {
      setResults([]);
      setOpen(false);
      return;
    }

    const timeout = setTimeout(async () => {
      const term = searchTerm.toLowerCase();

      const [cariSnap, stokSnap] = await Promise.all([
        getDocs(query(
          collection(db, 'contacts'),
          where('userId', '==', user.uid),
          limit(5)
        )),
        getDocs(query(
          collection(db, 'products'),
          where('userId', '==', user.uid),
          limit(5)
        )),
      ]);

      const cariResults: SearchResult[] = cariSnap.docs
        .filter((d) => d.data().name?.toLowerCase().includes(term))
        .map((d) => ({
          id: d.id,
          type: 'cari',
          label: d.data().name,
          sub: d.data().type === 'customer' ? 'Müşteri' : 'Tedarikçi',
        }));

      const stokResults: SearchResult[] = stokSnap.docs
        .filter((d) => d.data().name?.toLowerCase().includes(term) || d.data().sku?.toLowerCase().includes(term))
        .map((d) => ({
          id: d.id,
          type: 'stok',
          label: d.data().name,
          sub: `SKU: ${d.data().sku}`,
        }));

      setResults([...cariResults, ...stokResults]);
      setOpen(true);
    }, 300);

    return () => clearTimeout(timeout);
  }, [searchTerm, user]);

  const handleSelect = (r: SearchResult) => {
    setSearchTerm('');
    setOpen(false);
    router.push(r.type === 'cari' ? `/cari` : `/stok`);
  };

  return (
    <header className="
      fixed top-0 left-60 right-0 h-14 z-30 flex items-center px-6 gap-4
      bg-[var(--surface)] border-b border-[var(--border)]
    ">
      <div className="relative flex-1 max-w-md">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
        <input
          ref={inputRef}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Cari veya ürün ara..."
          className="
            w-full pl-9 pr-4 py-2 text-sm rounded-lg
            bg-[var(--surface-2)] border border-[var(--border)]
            text-[var(--text)] placeholder:text-[var(--text-muted)]
            focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40
            transition-all duration-150
          "
        />
        {searchTerm && (
          <button onClick={() => { setSearchTerm(''); setOpen(false); }} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text)]">
            <X size={14} />
          </button>
        )}
        <AnimatePresence>
          {open && results.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="absolute top-full left-0 right-0 mt-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl overflow-hidden"
            >
              {results.map((r) => (
                <button
                  key={r.id}
                  onClick={() => handleSelect(r)}
                  className="flex items-center gap-3 w-full px-4 py-3 text-left hover:bg-[var(--surface-2)] transition-colors"
                >
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${r.type === 'cari' ? 'bg-blue-500/15 text-blue-400' : 'bg-emerald-500/15 text-emerald-400'}`}>
                    {r.type === 'cari' ? 'Cari' : 'Stok'}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-[var(--text)]">{r.label}</p>
                    <p className="text-xs text-[var(--text-muted)]">{r.sub}</p>
                  </div>
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={toggleTheme}
          className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-2)] transition-all"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </motion.button>
      </div>
    </header>
  );
}

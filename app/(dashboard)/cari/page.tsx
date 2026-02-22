'use client';

import { useEffect, useState } from 'react';
import { db } from '@/lib/firebase';
import { useAuth } from '@/contexts/AuthContext';
import {
  collection, query, where, onSnapshot,
  addDoc, serverTimestamp, doc, deleteDoc,
} from 'firebase/firestore';
import { Plus, Search, Trash2, ChevronRight, Users } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import PageTransition from '@/components/PageTransition';

interface Contact {
  id: string;
  name: string;
  type: 'customer' | 'supplier';
  phone?: string;
  email?: string;
  balance: number;
}

export default function CariPage() {
  const { user } = useAuth();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: '', type: 'customer', phone: '', email: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    return onSnapshot(
      query(collection(db, 'contacts'), where('userId', '==', user.uid)),
      (snap) => setContacts(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Contact)))
    );
  }, [user]);

  const filtered = contacts.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email?.toLowerCase().includes(search.toLowerCase()) ||
      c.phone?.includes(search)
  );

  const handleAdd = async () => {
    if (!form.name.trim() || !user) return;
    setLoading(true);
    await addDoc(collection(db, 'contacts'), {
      ...form,
      balance: 0,
      userId: user.uid,
      createdAt: serverTimestamp(),
    });
    setForm({ name: '', type: 'customer', phone: '', email: '' });
    setShowAdd(false);
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bu cariyi silmek istediğinize emin misiniz?')) return;
    await deleteDoc(doc(db, 'contacts', id));
  };

  const fmt = (n: number) =>
    new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(n);

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[var(--text)]">Cari</h1>
            <p className="text-sm text-[var(--text-muted)] mt-1">{contacts.length} kayıt</p>
          </div>
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => setShowAdd(true)}
            className="flex items-center gap-2 px-4 py-2 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-medium rounded-xl transition-colors"
          >
            <Plus size={16} /> Yeni Cari
          </motion.button>
        </div>

        <div className="relative max-w-sm">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="İsim, e-posta veya telefon ara..."
            className="w-full pl-9 pr-4 py-2 text-sm rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40"
          />
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border)]">
                {['Ad / Soyad', 'Tür', 'Telefon', 'E-posta', 'Bakiye', ''].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center text-[var(--text-muted)]">
                      <Users size={32} className="mx-auto mb-2 opacity-30" />
                      <p className="text-sm">Kayıt bulunamadı</p>
                    </td>
                  </tr>
                )}
                {filtered.map((c) => (
                  <motion.tr
                    key={c.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface-2)] transition-colors group"
                  >
                    <td className="px-4 py-3 font-medium text-[var(--text)]">{c.name}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${c.type === 'customer' ? 'bg-blue-500/15 text-blue-400' : 'bg-purple-500/15 text-purple-400'}`}>
                        {c.type === 'customer' ? 'Müşteri' : 'Tedarikçi'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[var(--text-muted)]">{c.phone || '-'}</td>
                    <td className="px-4 py-3 text-[var(--text-muted)]">{c.email || '-'}</td>
                    <td className="px-4 py-3">
                      <span className={`font-semibold ${c.balance >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                        {fmt(c.balance)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Link href={`/cari/${c.id}`}>
                          <motion.button whileTap={{ scale: 0.9 }} className="p-1.5 rounded-lg hover:bg-[var(--accent)]/15 text-[var(--accent)] transition-colors">
                            <ChevronRight size={15} />
                          </motion.button>
                        </Link>
                        <motion.button whileTap={{ scale: 0.9 }} onClick={() => handleDelete(c.id)} className="p-1.5 rounded-lg hover:bg-red-500/15 text-red-400 transition-colors">
                          <Trash2 size={15} />
                        </motion.button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {showAdd && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
            onClick={(e) => e.target === e.currentTarget && setShowAdd(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 w-full max-w-md mx-4 shadow-2xl"
            >
              <h2 className="text-lg font-semibold text-[var(--text)] mb-4">Yeni Cari Ekle</h2>
              <div className="space-y-3">
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Ad Soyad / Firma Adı *"
                  className="w-full px-3 py-2.5 text-sm rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40"
                />
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className="w-full px-3 py-2.5 text-sm rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40"
                >
                  <option value="customer">Müşteri</option>
                  <option value="supplier">Tedarikçi</option>
                </select>
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="Telefon"
                  className="w-full px-3 py-2.5 text-sm rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40"
                />
                <input
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="E-posta"
                  type="email"
                  className="w-full px-3 py-2.5 text-sm rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40"
                />
              </div>
              <div className="flex gap-3 mt-5">
                <button onClick={() => setShowAdd(false)} className="flex-1 py-2.5 text-sm rounded-xl border border-[var(--border)] text-[var(--text-muted)] hover:bg-[var(--surface-2)] transition-colors">İptal</button>
                <button onClick={handleAdd} disabled={loading} className="flex-1 py-2.5 text-sm rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-medium transition-colors disabled:opacity-50">
                  {loading ? 'Kaydediliyor...' : 'Kaydet'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageTransition>
  );
}

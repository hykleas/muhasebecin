'use client';

import { useEffect, useState } from 'react';
import { db } from '@/lib/firebase';
import { useAuth } from '@/contexts/AuthContext';
import {
  collection, query, where, onSnapshot,
  addDoc, serverTimestamp, doc, deleteDoc, Timestamp,
} from 'firebase/firestore';
import { Plus, Trash2, Receipt } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import PageTransition from '@/components/PageTransition';

const CATEGORIES = ['Kira', 'Maaş', 'Faturalar', 'Malzeme', 'Ulaşım', 'Pazarlama', 'Diğer'];

const COLORS = ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#64748b'];

interface Expense {
  id: string;
  amount: number;
  category: string;
  description?: string;
  date: Timestamp;
}

export default function GiderPage() {
  const { user } = useAuth();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [filterCat, setFilterCat] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ amount: '', category: CATEGORIES[0], description: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    return onSnapshot(
      query(collection(db, 'expenses'), where('userId', '==', user.uid)),
      (snap) => {
        const data = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Expense));
        data.sort((a, b) => (b.date?.seconds ?? 0) - (a.date?.seconds ?? 0));
        setExpenses(data);
      }
    );
  }, [user]);

  const filtered = filterCat ? expenses.filter((e) => e.category === filterCat) : expenses;

  const handleAdd = async () => {
    if (!form.amount || !user) return;
    setLoading(true);
    await addDoc(collection(db, 'expenses'), {
      ...form,
      amount: Number(form.amount),
      userId: user.uid,
      date: serverTimestamp(),
    });
    setForm({ amount: '', category: CATEGORIES[0], description: '' });
    setShowAdd(false);
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bu gideri silmek istiyor musunuz?')) return;
    await deleteDoc(doc(db, 'expenses', id));
  };

  const fmt = (n: number) =>
    new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(n);

  const pieData = CATEGORIES.map((cat, i) => ({
    name: cat,
    value: expenses.filter((e) => e.category === cat).reduce((s, e) => s + e.amount, 0),
    color: COLORS[i],
  })).filter((d) => d.value > 0);

  const total = expenses.reduce((s, e) => s + e.amount, 0);

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[var(--text)]">Gider</h1>
            <p className="text-sm text-[var(--text-muted)] mt-1">Toplam: {fmt(total)}</p>
          </div>
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => setShowAdd(true)}
            className="flex items-center gap-2 px-4 py-2 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-medium rounded-xl transition-colors"
          >
            <Plus size={16} /> Gider Ekle
          </motion.button>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 space-y-4">
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setFilterCat('')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${!filterCat ? 'bg-[var(--accent)] text-white' : 'bg-[var(--surface-2)] text-[var(--text-muted)] hover:text-[var(--text)]'}`}
              >
                Tümü
              </button>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setFilterCat(cat === filterCat ? '' : cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${filterCat === cat ? 'bg-[var(--accent)] text-white' : 'bg-[var(--surface-2)] text-[var(--text-muted)] hover:text-[var(--text)]'}`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[var(--border)]">
                    {['Tarih', 'Kategori', 'Açıklama', 'Tutar', ''].map((h) => (
                      <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <AnimatePresence>
                    {filtered.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-4 py-12 text-center text-[var(--text-muted)]">
                          <Receipt size={32} className="mx-auto mb-2 opacity-30" />
                          <p className="text-sm">Gider bulunamadı</p>
                        </td>
                      </tr>
                    )}
                    {filtered.map((e) => (
                      <motion.tr key={e.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface-2)] transition-colors group">
                        <td className="px-4 py-3 text-[var(--text-muted)] text-xs">{e.date?.toDate?.()?.toLocaleDateString('tr-TR') ?? '-'}</td>
                        <td className="px-4 py-3">
                          <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-[var(--surface-2)] text-[var(--text-muted)]">{e.category}</span>
                        </td>
                        <td className="px-4 py-3 text-[var(--text)]">{e.description || '-'}</td>
                        <td className="px-4 py-3 font-semibold text-red-400">{fmt(e.amount)}</td>
                        <td className="px-4 py-3">
                          <motion.button whileTap={{ scale: 0.9 }} onClick={() => handleDelete(e.id)} className="p-1.5 rounded-lg hover:bg-red-500/15 text-red-400 transition-colors opacity-0 group-hover:opacity-100">
                            <Trash2 size={15} />
                          </motion.button>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
            <h2 className="text-sm font-semibold text-[var(--text)] mb-4">Kategoriye Göre Dağılım</h2>
            {pieData.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3}>
                      {pieData.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => fmt(Number(v))} contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-2 mt-3">
                  {pieData.map((d, i) => (
                    <div key={i} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }} />
                        <span className="text-[var(--text-muted)]">{d.name}</span>
                      </div>
                      <span className="font-medium text-[var(--text)]">{fmt(d.value)}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="text-center text-[var(--text-muted)] text-sm py-8">Gider verisi yok</p>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showAdd && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={(e) => e.target === e.currentTarget && setShowAdd(false)}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 w-full max-w-md mx-4 shadow-2xl">
              <h2 className="text-lg font-semibold text-[var(--text)] mb-4">Gider Ekle</h2>
              <div className="space-y-3">
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full px-3 py-2.5 text-sm rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40">
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <input value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="Tutar (₺) *" type="number" className="w-full px-3 py-2.5 text-sm rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40" />
                <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Açıklama" className="w-full px-3 py-2.5 text-sm rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40" />
              </div>
              <div className="flex gap-3 mt-5">
                <button onClick={() => setShowAdd(false)} className="flex-1 py-2.5 text-sm rounded-xl border border-[var(--border)] text-[var(--text-muted)] hover:bg-[var(--surface-2)] transition-colors">İptal</button>
                <button onClick={handleAdd} disabled={loading} className="flex-1 py-2.5 text-sm rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-medium transition-colors disabled:opacity-50">{loading ? 'Kaydediliyor...' : 'Kaydet'}</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageTransition>
  );
}

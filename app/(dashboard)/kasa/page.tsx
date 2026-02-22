'use client';

import { useEffect, useState } from 'react';
import { db } from '@/lib/firebase';
import { useAuth } from '@/contexts/AuthContext';
import {
  collection, query, where, onSnapshot,
  addDoc, serverTimestamp, Timestamp,
} from 'firebase/firestore';
import { ArrowUpRight, ArrowDownLeft, Wallet } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import PageTransition from '@/components/PageTransition';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const IN_CATS = ['Satış Tahsilatı', 'Cari Tahsilat', 'Diğer Gelir'];
const OUT_CATS = ['Gider Ödemesi', 'Tedarikçi Ödemesi', 'Personel Ödemesi', 'Diğer Gider'];
const MONTHS = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

interface CashFlow {
  id: string;
  type: 'in' | 'out';
  amount: number;
  category: string;
  description?: string;
  date: Timestamp;
}

export default function KasaPage() {
  const { user } = useAuth();
  const [flows, setFlows] = useState<CashFlow[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [flowType, setFlowType] = useState<'in' | 'out'>('in');
  const [form, setForm] = useState({ amount: '', category: '', description: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    return onSnapshot(
      query(collection(db, 'cashflow'), where('userId', '==', user.uid)),
      (snap) => {
        const data = snap.docs.map((d) => ({ id: d.id, ...d.data() } as CashFlow));
        data.sort((a, b) => (b.date?.seconds ?? 0) - (a.date?.seconds ?? 0));
        setFlows(data);
      }
    );
  }, [user]);

  const totalIn = flows.filter((f) => f.type === 'in').reduce((s, f) => s + f.amount, 0);
  const totalOut = flows.filter((f) => f.type === 'out').reduce((s, f) => s + f.amount, 0);
  const balance = totalIn - totalOut;

  const handleAdd = async () => {
    if (!form.amount || !form.category || !user) return;
    setLoading(true);
    await addDoc(collection(db, 'cashflow'), {
      type: flowType,
      amount: Number(form.amount),
      category: form.category,
      description: form.description,
      userId: user.uid,
      date: serverTimestamp(),
    });
    setForm({ amount: '', category: '', description: '' });
    setShowAdd(false);
    setLoading(false);
  };

  const openAdd = (t: 'in' | 'out') => {
    setFlowType(t);
    setForm({ amount: '', category: '', description: '' });
    setShowAdd(true);
  };

  const fmt = (n: number) => new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(n);

  const now = new Date();
  const chartData = MONTHS.slice(0, now.getMonth() + 1).map((month, i) => ({
    month,
    Giriş: flows.filter((f) => f.type === 'in' && f.date?.toDate?.()?.getMonth() === i && f.date?.toDate?.()?.getFullYear() === now.getFullYear()).reduce((s, f) => s + f.amount, 0),
    Çıkış: flows.filter((f) => f.type === 'out' && f.date?.toDate?.()?.getMonth() === i && f.date?.toDate?.()?.getFullYear() === now.getFullYear()).reduce((s, f) => s + f.amount, 0),
  }));

  const cats = flowType === 'in' ? IN_CATS : OUT_CATS;

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[var(--text)]">Kasa</h1>
            <p className="text-sm text-[var(--text-muted)] mt-1">Nakit akış takibi</p>
          </div>
          <div className="flex items-center gap-3">
            <motion.button whileTap={{ scale: 0.97 }} onClick={() => openAdd('in')} className="flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-medium rounded-xl transition-colors">
              <ArrowDownLeft size={16} /> Kasa Girişi
            </motion.button>
            <motion.button whileTap={{ scale: 0.97 }} onClick={() => openAdd('out')} className="flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white text-sm font-medium rounded-xl transition-colors">
              <ArrowUpRight size={16} /> Kasa Çıkışı
            </motion.button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/15 flex items-center justify-center"><Wallet size={16} className="text-indigo-400" /></div>
              <p className="text-xs text-[var(--text-muted)] font-medium">Kasa Bakiyesi</p>
            </div>
            <p className={`text-2xl font-bold ${balance >= 0 ? 'text-[var(--text)]' : 'text-red-400'}`}>{fmt(balance)}</p>
          </div>
          <div className="p-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/15 flex items-center justify-center"><ArrowDownLeft size={16} className="text-emerald-400" /></div>
              <p className="text-xs text-[var(--text-muted)] font-medium">Toplam Giriş</p>
            </div>
            <p className="text-2xl font-bold text-emerald-400">{fmt(totalIn)}</p>
          </div>
          <div className="p-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-8 h-8 rounded-lg bg-red-500/15 flex items-center justify-center"><ArrowUpRight size={16} className="text-red-400" /></div>
              <p className="text-xs text-[var(--text-muted)] font-medium">Toplam Çıkış</p>
            </div>
            <p className="text-2xl font-bold text-red-400">{fmt(totalOut)}</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          <h2 className="text-sm font-semibold text-[var(--text)] mb-4">Aylık Nakit Akışı</h2>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="gi" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#10b981" stopOpacity={0.3} /><stop offset="95%" stopColor="#10b981" stopOpacity={0} /></linearGradient>
                <linearGradient id="ci" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} /><stop offset="95%" stopColor="#ef4444" stopOpacity={0} /></linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, fontSize: 12 }} />
              <Area type="monotone" dataKey="Giriş" stroke="#10b981" strokeWidth={2} fill="url(#gi)" />
              <Area type="monotone" dataKey="Çıkış" stroke="#ef4444" strokeWidth={2} fill="url(#ci)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border)]">
                {['Tarih', 'Tür', 'Kategori', 'Açıklama', 'Tutar'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {flows.length === 0 && (
                  <tr><td colSpan={5} className="px-4 py-12 text-center text-[var(--text-muted)]"><Wallet size={32} className="mx-auto mb-2 opacity-30" /><p className="text-sm">İşlem bulunamadı</p></td></tr>
                )}
                {flows.map((f) => (
                  <motion.tr key={f.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface-2)] transition-colors">
                    <td className="px-4 py-3 text-xs text-[var(--text-muted)]">{f.date?.toDate?.()?.toLocaleDateString('tr-TR') ?? '-'}</td>
                    <td className="px-4 py-3">
                      <div className={`flex items-center gap-1.5 text-xs font-medium ${f.type === 'in' ? 'text-emerald-400' : 'text-red-400'}`}>
                        {f.type === 'in' ? <ArrowDownLeft size={13} /> : <ArrowUpRight size={13} />}
                        {f.type === 'in' ? 'Giriş' : 'Çıkış'}
                      </div>
                    </td>
                    <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-full text-xs bg-[var(--surface-2)] text-[var(--text-muted)]">{f.category}</span></td>
                    <td className="px-4 py-3 text-[var(--text)]">{f.description || '-'}</td>
                    <td className="px-4 py-3">
                      <span className={`font-semibold ${f.type === 'in' ? 'text-emerald-400' : 'text-red-400'}`}>
                        {f.type === 'in' ? '+' : '-'}{fmt(f.amount)}
                      </span>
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
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={(e) => e.target === e.currentTarget && setShowAdd(false)}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 w-full max-w-md mx-4 shadow-2xl">
              <h2 className={`text-lg font-semibold mb-4 ${flowType === 'in' ? 'text-emerald-400' : 'text-red-400'}`}>
                {flowType === 'in' ? 'Kasa Girişi Ekle' : 'Kasa Çıkışı Ekle'}
              </h2>
              <div className="space-y-3">
                <input value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="Tutar (₺) *" type="number" className="w-full px-3 py-2.5 text-sm rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40" />
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full px-3 py-2.5 text-sm rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40">
                  <option value="">Kategori seç *</option>
                  {cats.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Açıklama" className="w-full px-3 py-2.5 text-sm rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40" />
              </div>
              <div className="flex gap-3 mt-5">
                <button onClick={() => setShowAdd(false)} className="flex-1 py-2.5 text-sm rounded-xl border border-[var(--border)] text-[var(--text-muted)] hover:bg-[var(--surface-2)] transition-colors">İptal</button>
                <button onClick={handleAdd} disabled={loading} className={`flex-1 py-2.5 text-sm rounded-xl text-white font-medium transition-colors disabled:opacity-50 ${flowType === 'in' ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-red-500 hover:bg-red-600'}`}>{loading ? 'Kaydediliyor...' : 'Kaydet'}</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageTransition>
  );
}

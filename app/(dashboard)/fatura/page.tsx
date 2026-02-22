'use client';

import { useEffect, useState } from 'react';
import { db } from '@/lib/firebase';
import { useAuth } from '@/contexts/AuthContext';
import {
  collection, query, where, onSnapshot,
  doc, updateDoc, Timestamp,
} from 'firebase/firestore';
import { Plus, FileText, Clock, CheckCircle, XCircle, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import PageTransition from '@/components/PageTransition';

interface Invoice {
  id: string;
  type: 'sale' | 'purchase';
  invoiceNo: string;
  contactName: string;
  contactId: string;
  total: number;
  kdvTotal: number;
  grandTotal: number;
  status: 'draft' | 'sent' | 'paid' | 'cancelled';
  date: Timestamp;
  dueDate?: string;
  notes?: string;
}

const STATUS_MAP = {
  draft: { label: 'Taslak', color: 'bg-[var(--surface-2)] text-[var(--text-muted)]', icon: Clock },
  sent: { label: 'Gönderildi', color: 'bg-blue-500/15 text-blue-400', icon: FileText },
  paid: { label: 'Ödendi', color: 'bg-emerald-500/15 text-emerald-400', icon: CheckCircle },
  cancelled: { label: 'İptal', color: 'bg-red-500/15 text-red-400', icon: XCircle },
};

export default function FaturaPage() {
  const { user } = useAuth();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [filterType, setFilterType] = useState<'all' | 'sale' | 'purchase'>('all');
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => {
    if (!user) return;
    return onSnapshot(
      query(collection(db, 'invoices'), where('userId', '==', user.uid)),
      (snap) => {
        const data = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Invoice));
        data.sort((a, b) => (b.date?.seconds ?? 0) - (a.date?.seconds ?? 0));
        setInvoices(data);
      }
    );
  }, [user]);

  const filtered = invoices.filter((inv) => {
    if (filterType !== 'all' && inv.type !== filterType) return false;
    if (filterStatus && inv.status !== filterStatus) return false;
    return true;
  });

  const handleStatusChange = async (id: string, status: Invoice['status']) => {
    await updateDoc(doc(db, 'invoices', id), { status });
  };

  const fmt = (n: number) =>
    new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(n);

  const totalSales = invoices.filter((i) => i.type === 'sale' && i.status === 'paid').reduce((s, i) => s + i.grandTotal, 0);
  const totalPurchases = invoices.filter((i) => i.type === 'purchase' && i.status === 'paid').reduce((s, i) => s + i.grandTotal, 0);
  const pending = invoices.filter((i) => i.status === 'sent').reduce((s, i) => s + i.grandTotal, 0);

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[var(--text)]">Faturalar</h1>
            <p className="text-sm text-[var(--text-muted)] mt-1">{invoices.length} fatura</p>
          </div>
          <Link href="/fatura/yeni">
            <motion.button whileTap={{ scale: 0.97 }} className="flex items-center gap-2 px-4 py-2 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-medium rounded-xl transition-colors">
              <Plus size={16} /> Yeni Fatura
            </motion.button>
          </Link>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Tahsil Edilen', value: totalSales, color: 'text-emerald-400' },
            { label: 'Bekleyen Alacak', value: pending, color: 'text-amber-400' },
            { label: 'Yapılan Alımlar', value: totalPurchases, color: 'text-red-400' },
          ].map(({ label, value, color }) => (
            <div key={label} className="p-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
              <p className="text-xs text-[var(--text-muted)]">{label}</p>
              <p className={`text-xl font-bold mt-1 ${color}`}>{fmt(value)}</p>
            </div>
          ))}
        </div>

        <div className="flex gap-3 flex-wrap">
          {(['all', 'sale', 'purchase'] as const).map((t) => (
            <button key={t} onClick={() => setFilterType(t)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${filterType === t ? 'bg-[var(--accent)] text-white' : 'bg-[var(--surface)] border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'}`}>
              {t === 'all' ? 'Tümü' : t === 'sale' ? 'Satış Faturaları' : 'Alış Faturaları'}
            </button>
          ))}
          <div className="w-px bg-[var(--border)] mx-1" />
          {Object.entries(STATUS_MAP).map(([key, { label }]) => (
            <button key={key} onClick={() => setFilterStatus(filterStatus === key ? '' : key)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${filterStatus === key ? 'bg-[var(--accent)] text-white' : 'bg-[var(--surface)] border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'}`}>
              {label}
            </button>
          ))}
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border)]">
                {['Fatura No', 'Tür', 'Cari', 'Tarih', 'Vade', 'Tutar', 'KDV', 'Toplam', 'Durum', ''].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wide whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {filtered.length === 0 && (
                  <tr><td colSpan={10} className="px-4 py-12 text-center text-[var(--text-muted)]"><FileText size={32} className="mx-auto mb-2 opacity-30" /><p className="text-sm">Fatura bulunamadı</p></td></tr>
                )}
                {filtered.map((inv) => {
                  const s = STATUS_MAP[inv.status];
                  return (
                    <motion.tr key={inv.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface-2)] transition-colors group">
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-[var(--text)]">{inv.invoiceNo}</td>
                      <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${inv.type === 'sale' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-blue-500/15 text-blue-400'}`}>{inv.type === 'sale' ? 'Satış' : 'Alış'}</span></td>
                      <td className="px-4 py-3 font-medium text-[var(--text)]">{inv.contactName}</td>
                      <td className="px-4 py-3 text-xs text-[var(--text-muted)]">{inv.date?.toDate?.()?.toLocaleDateString('tr-TR') ?? '-'}</td>
                      <td className="px-4 py-3 text-xs text-[var(--text-muted)]">{inv.dueDate || '-'}</td>
                      <td className="px-4 py-3 text-xs text-[var(--text-muted)]">{fmt(inv.total)}</td>
                      <td className="px-4 py-3 text-xs text-[var(--text-muted)]">{fmt(inv.kdvTotal)}</td>
                      <td className="px-4 py-3 font-semibold text-[var(--text)]">{fmt(inv.grandTotal)}</td>
                      <td className="px-4 py-3">
                        <select value={inv.status} onChange={(e) => handleStatusChange(inv.id, e.target.value as Invoice['status'])} className={`text-xs px-2 py-1 rounded-full font-medium border-0 cursor-pointer focus:outline-none focus:ring-1 focus:ring-[var(--accent)] ${s.color}`}>
                          {Object.entries(STATUS_MAP).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <Link href={`/fatura/${inv.id}`}>
                          <motion.button whileTap={{ scale: 0.9 }} className="p-1.5 rounded-lg hover:bg-[var(--accent)]/15 text-[var(--accent)] opacity-0 group-hover:opacity-100 transition-opacity">
                            <ChevronRight size={15} />
                          </motion.button>
                        </Link>
                      </td>
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </div>
    </PageTransition>
  );
}

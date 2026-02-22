'use client';

import { useEffect, useState } from 'react';
import { db } from '@/lib/firebase';
import { useAuth } from '@/contexts/AuthContext';
import { collection, query, where, onSnapshot, Timestamp } from 'firebase/firestore';
import { TrendingUp, TrendingDown, Package, Wallet, FileText, AlertTriangle } from 'lucide-react';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { motion } from 'framer-motion';
import PageTransition from '@/components/PageTransition';
import Link from 'next/link';

const MONTHS = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

interface StatCardProps { title: string; value: string; icon: React.ElementType; color: string; sub?: string; href?: string; }

function StatCard({ title, value, icon: Icon, color, sub, href }: StatCardProps) {
  const inner = (
    <motion.div whileHover={{ y: -2 }} className="p-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] flex items-start gap-4 cursor-default">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}><Icon size={20} className="text-white" /></div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-[var(--text-muted)] font-medium mb-1">{title}</p>
        <p className="text-2xl font-bold text-[var(--text)] truncate">{value}</p>
        {sub && <p className="text-xs text-[var(--text-muted)] mt-0.5">{sub}</p>}
      </div>
    </motion.div>
  );
  return href ? <Link href={href}>{inner}</Link> : inner;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [expenses, setExpenses] = useState<{ amount: number; date: Timestamp }[]>([]);
  const [products, setProducts] = useState<{ stock: number; purchasePrice: number }[]>([]);
  const [invoices, setInvoices] = useState<{ type: string; status: string; grandTotal: number; date: Timestamp }[]>([]);
  const [cashflows, setCashflows] = useState<{ type: string; amount: number; date: Timestamp }[]>([]);

  useEffect(() => {
    if (!user) return;
    const uid = user.uid;
    const u1 = onSnapshot(query(collection(db, 'expenses'), where('userId', '==', uid)), (s) => setExpenses(s.docs.map((d) => d.data() as { amount: number; date: Timestamp })));
    const u2 = onSnapshot(query(collection(db, 'products'), where('userId', '==', uid)), (s) => setProducts(s.docs.map((d) => d.data() as { stock: number; purchasePrice: number })));
    const u3 = onSnapshot(query(collection(db, 'invoices'), where('userId', '==', uid)), (s) => setInvoices(s.docs.map((d) => d.data() as { type: string; status: string; grandTotal: number; date: Timestamp })));
    const u4 = onSnapshot(query(collection(db, 'cashflow'), where('userId', '==', uid)), (s) => setCashflows(s.docs.map((d) => d.data() as { type: string; amount: number; date: Timestamp })));
    return () => { u1(); u2(); u3(); u4(); };
  }, [user]);

  const fmt = (n: number) => new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(n);
  const now = new Date();

  const stockValue = products.reduce((s, p) => s + p.stock * p.purchasePrice, 0);
  const lowStock = products.filter((p) => p.stock < 10).length;
  const cashIn = cashflows.filter((c) => c.type === 'in').reduce((s, c) => s + c.amount, 0);
  const cashOut = cashflows.filter((c) => c.type === 'out').reduce((s, c) => s + c.amount, 0);
  const kasaBakiye = cashIn - cashOut;
  const pendingInvoices = invoices.filter((i) => i.status === 'sent').reduce((s, i) => s + i.grandTotal, 0);
  const totalSales = invoices.filter((i) => i.type === 'sale' && i.status !== 'cancelled').reduce((s, i) => s + i.grandTotal, 0);
  const monthExp = expenses.filter((e) => { const d = e.date?.toDate?.() ?? new Date(0); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); }).reduce((s, e) => s + e.amount, 0);

  const chartData = MONTHS.slice(0, now.getMonth() + 1).map((month, i) => ({
    month,
    'Satış': invoices.filter((inv) => inv.type === 'sale' && inv.status !== 'cancelled' && inv.date?.toDate?.()?.getMonth() === i && inv.date?.toDate?.()?.getFullYear() === now.getFullYear()).reduce((s, inv) => s + inv.grandTotal, 0),
    'Gider': expenses.filter((e) => { const d = e.date?.toDate?.() ?? new Date(0); return d.getMonth() === i && d.getFullYear() === now.getFullYear(); }).reduce((s, e) => s + e.amount, 0),
  }));

  const recentInvoices = [...invoices].sort((a, b) => (b.date?.seconds ?? 0) - (a.date?.seconds ?? 0)).slice(0, 5);

  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text)]">Dashboard</h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">{now.toLocaleDateString('tr-TR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>

        <div className="grid grid-cols-2 xl:grid-cols-5 gap-4">
          <StatCard href="/kasa" title="Kasa Bakiyesi" value={fmt(kasaBakiye)} icon={Wallet} color="bg-indigo-500" sub="nakit durumu" />
          <StatCard href="/fatura" title="Toplam Satış" value={fmt(totalSales)} icon={TrendingUp} color="bg-emerald-500" sub="iptal hariç tüm satışlar" />
          <StatCard href="/fatura" title="Bekleyen Alacak" value={fmt(pendingInvoices)} icon={FileText} color="bg-amber-500" sub="gönderildi, ödenmedi" />
          <StatCard href="/stok" title="Stok Değeri" value={fmt(stockValue)} icon={Package} color={lowStock > 0 ? 'bg-red-500' : 'bg-emerald-500'} sub={lowStock > 0 ? `${lowStock} ürün kritik` : `${products.length} ürün`} />
          <StatCard href="/cari" title="Aylık Gider" value={fmt(monthExp)} icon={TrendingDown} color="bg-red-500" sub={`${now.toLocaleString('tr-TR', { month: 'long' })} ayı`} />
        </div>

        {lowStock > 0 && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3 p-4 rounded-2xl border border-amber-500/30 bg-amber-500/10">
            <AlertTriangle size={18} className="text-amber-400 shrink-0" />
            <div>
              <p className="text-sm font-medium text-amber-400">{lowStock} ürün kritik stok seviyesinde</p>
              <p className="text-xs text-amber-400/70">Stok sayfasından güncelleme yapabilirsiniz.</p>
            </div>
            <Link href="/stok" className="ml-auto text-xs text-amber-400 font-medium hover:underline shrink-0">Stoka Git →</Link>
          </motion.div>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <div className="p-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
            <h2 className="text-sm font-semibold text-[var(--text)] mb-4">Satış vs Gider</h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, fontSize: 12 }} />
                <Bar dataKey="Satış" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Gider" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="p-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-[var(--text)]">Son Faturalar</h2>
              <Link href="/fatura" className="text-xs text-[var(--accent)] hover:underline">Tümünü gör</Link>
            </div>
            {recentInvoices.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-40 text-[var(--text-muted)]">
                <FileText size={28} className="opacity-30 mb-2" />
                <p className="text-xs">Henüz fatura yok</p>
              </div>
            ) : (
              <div className="space-y-2">
                {recentInvoices.map((inv: { type: string; status: string; grandTotal: number; date: Timestamp } & { invoiceNo?: string; contactName?: string }, idx) => (
                  <div key={idx} className="flex items-center gap-3 p-3 rounded-xl bg-[var(--surface-2)]">
                    <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${inv.type === 'sale' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-blue-500/15 text-blue-400'}`}>
                      {inv.type === 'sale' ? 'S' : 'A'}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-[var(--text)] truncate">{(inv as { contactName?: string }).contactName || 'Cari'}</p>
                      <p className="text-xs text-[var(--text-muted)]">{inv.date?.toDate?.()?.toLocaleDateString('tr-TR') ?? '-'}</p>
                    </div>
                    <span className="text-xs font-semibold text-[var(--text)]">{fmt(inv.grandTotal)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </PageTransition>
  );
}

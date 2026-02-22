'use client';

import { useEffect, useState } from 'react';
import { db } from '@/lib/firebase';
import { useAuth } from '@/contexts/AuthContext';
import {
  doc, getDoc, collection, query, where,
  onSnapshot, addDoc, serverTimestamp, Timestamp, updateDoc, increment,
} from 'firebase/firestore';
import { ArrowLeft, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import PageTransition from '@/components/PageTransition';

interface Contact {
  id: string;
  name: string;
  type: string;
  phone?: string;
  email?: string;
  balance: number;
}

interface Transaction {
  id: string;
  type: 'debit' | 'credit';
  amount: number;
  description: string;
  date: Timestamp;
}

export default function ContactDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [contact, setContact] = useState<Contact | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ type: 'debit', amount: '', description: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!id || !user) return;
    getDoc(doc(db, 'contacts', id)).then((d) => {
      if (d.exists()) setContact({ id: d.id, ...d.data() } as Contact);
    });
    return onSnapshot(
      query(collection(db, 'transactions'), where('contactId', '==', id), where('userId', '==', user.uid)),
      (snap) => {
        const txs = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Transaction));
        txs.sort((a, b) => (b.date?.seconds ?? 0) - (a.date?.seconds ?? 0));
        setTransactions(txs);
      }
    );
  }, [id, user]);

  const handleAdd = async () => {
    if (!form.amount || !user || !id) return;
    setLoading(true);
    const amt = parseFloat(form.amount);
    await addDoc(collection(db, 'transactions'), {
      contactId: id,
      userId: user.uid,
      type: form.type,
      amount: amt,
      description: form.description,
      date: serverTimestamp(),
    });
    const delta = form.type === 'debit' ? amt : -amt;
    await updateDoc(doc(db, 'contacts', id), { balance: increment(delta) });
    setContact((prev) => prev ? { ...prev, balance: prev.balance + delta } : prev);
    setForm({ type: 'debit', amount: '', description: '' });
    setShowAdd(false);
    setLoading(false);
  };

  const fmt = (n: number) =>
    new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(n);

  if (!contact) return (
    <div className="flex items-center justify-center h-48">
      <div className="w-6 h-6 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <PageTransition>
      <div className="space-y-6 max-w-3xl">
        <div className="flex items-center gap-4">
          <Link href="/cari">
            <motion.button whileTap={{ scale: 0.95 }} className="p-2 rounded-xl border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-2)] transition-colors">
              <ArrowLeft size={16} />
            </motion.button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-[var(--text)]">{contact.name}</h1>
            <p className="text-sm text-[var(--text-muted)]">{contact.type === 'customer' ? 'Müşteri' : 'Tedarikçi'} • {contact.phone || contact.email || ''}</p>
          </div>
          <div className="ml-auto text-right">
            <p className="text-xs text-[var(--text-muted)]">Bakiye</p>
            <p className={`text-2xl font-bold ${contact.balance >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {fmt(contact.balance)}
            </p>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-[var(--text)]">İşlem Geçmişi</h2>
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => setShowAdd(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-medium rounded-lg transition-colors"
            >
              <Plus size={13} /> İşlem Ekle
            </motion.button>
          </div>
          {transactions.length === 0 ? (
            <p className="text-center text-[var(--text-muted)] text-sm py-8">Henüz işlem yok</p>
          ) : (
            <div className="space-y-2">
              {transactions.map((tx) => (
                <div key={tx.id} className="flex items-center gap-4 p-3 rounded-xl bg-[var(--surface-2)]">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${tx.type === 'debit' ? 'bg-red-500/15 text-red-400' : 'bg-emerald-500/15 text-emerald-400'}`}>
                    {tx.type === 'debit' ? 'B' : 'A'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[var(--text)] truncate">{tx.description || (tx.type === 'debit' ? 'Borç' : 'Alacak')}</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {tx.date?.toDate?.()?.toLocaleDateString('tr-TR') ?? '-'}
                    </p>
                  </div>
                  <p className={`text-sm font-semibold ${tx.type === 'debit' ? 'text-red-400' : 'text-emerald-400'}`}>
                    {tx.type === 'debit' ? '-' : '+'}{fmt(tx.amount)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {showAdd && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={(e) => e.target === e.currentTarget && setShowAdd(false)}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 w-full max-w-md mx-4 shadow-2xl">
              <h2 className="text-lg font-semibold text-[var(--text)] mb-4">İşlem Ekle</h2>
              <div className="space-y-3">
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="w-full px-3 py-2.5 text-sm rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40">
                  <option value="debit">Borç</option>
                  <option value="credit">Alacak</option>
                </select>
                <input value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="Tutar *" type="number" className="w-full px-3 py-2.5 text-sm rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40" />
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

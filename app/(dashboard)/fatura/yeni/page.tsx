'use client';

import { useEffect, useState } from 'react';
import { db } from '@/lib/firebase';
import { useAuth } from '@/contexts/AuthContext';
import {
  collection, query, where, getDocs,
  addDoc, serverTimestamp, doc, updateDoc, increment,
} from 'firebase/firestore';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import PageTransition from '@/components/PageTransition';

interface Contact { id: string; name: string; }
interface Product { id: string; name: string; sku: string; sellPrice: number; purchasePrice: number; kdv: number; unit: string; stock: number; }
interface LineItem { productId: string; name: string; qty: number; unitPrice: number; kdv: number; unit: string; }

function genInvoiceNo(type: 'sale' | 'purchase') {
  const prefix = type === 'sale' ? 'STF' : 'ALF';
  const date = new Date();
  return `${prefix}-${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}-${Math.floor(Math.random() * 9000 + 1000)}`;
}

export default function YeniFaturaPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [type, setType] = useState<'sale' | 'purchase'>('sale');
  const [contactId, setContactId] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [notes, setNotes] = useState('');
  const [lines, setLines] = useState<LineItem[]>([{ productId: '', name: '', qty: 1, unitPrice: 0, kdv: 18, unit: 'Adet' }]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    getDocs(query(collection(db, 'contacts'), where('userId', '==', user.uid))).then((s) => setContacts(s.docs.map((d) => ({ id: d.id, ...d.data() } as Contact))));
    getDocs(query(collection(db, 'products'), where('userId', '==', user.uid))).then((s) => setProducts(s.docs.map((d) => ({ id: d.id, ...d.data() } as Product))));
  }, [user]);

  const setLine = (i: number, key: keyof LineItem, val: string | number) => {
    setLines((prev) => prev.map((l, idx) => idx === i ? { ...l, [key]: val } : l));
  };

  const selectProduct = (i: number, productId: string) => {
    const p = products.find((x) => x.id === productId);
    if (!p) return;
    setLines((prev) => prev.map((l, idx) => idx === i ? { ...l, productId, name: p.name, unitPrice: type === 'sale' ? p.sellPrice : p.purchasePrice, kdv: p.kdv ?? 18, unit: p.unit ?? 'Adet' } : l));
  };

  const addLine = () => setLines((prev) => [...prev, { productId: '', name: '', qty: 1, unitPrice: 0, kdv: 18, unit: 'Adet' }]);
  const removeLine = (i: number) => setLines((prev) => prev.filter((_, idx) => idx !== i));

  const lineTotal = (l: LineItem) => l.qty * l.unitPrice;
  const lineKdv = (l: LineItem) => lineTotal(l) * (l.kdv / 100);
  const total = lines.reduce((s, l) => s + lineTotal(l), 0);
  const kdvTotal = lines.reduce((s, l) => s + lineKdv(l), 0);
  const grandTotal = total + kdvTotal;

  const fmt = (n: number) => new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(n);

  const contact = contacts.find((c) => c.id === contactId);

  const handleSave = async (status: 'draft' | 'sent') => {
    if (!contactId || lines.every((l) => !l.name) || !user) return;
    setSaving(true);
    const invoiceNo = genInvoiceNo(type);
    await addDoc(collection(db, 'invoices'), {
      userId: user.uid,
      type,
      invoiceNo,
      contactId,
      contactName: contact?.name ?? '',
      lines,
      total,
      kdvTotal,
      grandTotal,
      status,
      dueDate,
      notes,
      date: serverTimestamp(),
    });

    for (const line of lines) {
      if (line.productId) {
        const delta = type === 'sale' ? -line.qty : line.qty;
        await updateDoc(doc(db, 'products', line.productId), { stock: increment(delta) });
      }
    }

    if (type === 'sale') {
      await updateDoc(doc(db, 'contacts', contactId), { balance: increment(grandTotal) });
    }

    router.push('/fatura');
  };

  return (
    <PageTransition>
      <div className="space-y-6 max-w-4xl">
        <div className="flex items-center gap-4">
          <Link href="/fatura">
            <motion.button whileTap={{ scale: 0.95 }} className="p-2 rounded-xl border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-2)] transition-colors">
              <ArrowLeft size={16} />
            </motion.button>
          </Link>
          <h1 className="text-2xl font-bold text-[var(--text)]">Yeni Fatura</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="p-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] space-y-4">
              <h2 className="text-sm font-semibold text-[var(--text)]">Fatura Bilgileri</h2>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-[var(--text-muted)]">Fatura Türü</label>
                  <select value={type} onChange={(e) => setType(e.target.value as 'sale' | 'purchase')} className="mt-1 w-full px-3 py-2.5 text-sm rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40">
                    <option value="sale">Satış Faturası</option>
                    <option value="purchase">Alış Faturası</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-[var(--text-muted)]">Cari *</label>
                  <select value={contactId} onChange={(e) => setContactId(e.target.value)} className="mt-1 w-full px-3 py-2.5 text-sm rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40">
                    <option value="">Cari seç...</option>
                    {contacts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-[var(--text-muted)]">Vade Tarihi</label>
                  <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="mt-1 w-full px-3 py-2.5 text-sm rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40" />
                </div>
                <div>
                  <label className="text-xs font-medium text-[var(--text-muted)]">Notlar</label>
                  <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Opsiyonel not..." className="mt-1 w-full px-3 py-2.5 text-sm rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40" />
                </div>
              </div>
            </div>

            <div className="p-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] space-y-3">
              <h2 className="text-sm font-semibold text-[var(--text)]">Kalemler</h2>
              <div className="space-y-2">
                {lines.map((line, i) => (
                  <div key={i} className="grid grid-cols-12 gap-2 items-start">
                    <div className="col-span-4">
                      <select value={line.productId} onChange={(e) => selectProduct(i, e.target.value)} className="w-full px-2 py-2 text-xs rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]/40">
                        <option value="">Ürün seç...</option>
                        {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                      </select>
                    </div>
                    <div className="col-span-2">
                      <input value={line.qty} onChange={(e) => setLine(i, 'qty', Number(e.target.value))} type="number" min="1" placeholder="Adet" className="w-full px-2 py-2 text-xs rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]/40" />
                    </div>
                    <div className="col-span-3">
                      <input value={line.unitPrice} onChange={(e) => setLine(i, 'unitPrice', Number(e.target.value))} type="number" min="0" step="0.01" placeholder="Birim fiyat" className="w-full px-2 py-2 text-xs rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]/40" />
                    </div>
                    <div className="col-span-2">
                      <select value={line.kdv} onChange={(e) => setLine(i, 'kdv', Number(e.target.value))} className="w-full px-2 py-2 text-xs rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] focus:outline-none">
                        {[0, 1, 8, 10, 18, 20].map((r) => <option key={r} value={r}>KDV %{r}</option>)}
                      </select>
                    </div>
                    <div className="col-span-1 flex items-center justify-end pt-1">
                      {lines.length > 1 && (
                        <button onClick={() => removeLine(i)} className="p-1.5 rounded-lg hover:bg-red-500/15 text-red-400 transition-colors"><Trash2 size={13} /></button>
                      )}
                    </div>
                    {line.qty > 0 && line.unitPrice > 0 && (
                      <div className="col-span-12 text-right text-xs text-[var(--text-muted)] -mt-1 pr-8">
                        {fmt(lineTotal(line))} + {fmt(lineKdv(line))} KDV = <span className="font-medium text-[var(--text)]">{fmt(lineTotal(line) + lineKdv(line))}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <button onClick={addLine} className="flex items-center gap-2 text-xs text-[var(--accent)] hover:text-[var(--accent-hover)] font-medium transition-colors mt-2">
                <Plus size={14} /> Kalem Ekle
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <div className="p-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] space-y-3 sticky top-20">
              <h2 className="text-sm font-semibold text-[var(--text)]">Özet</h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-[var(--text-muted)]"><span>Ara Toplam</span><span>{fmt(total)}</span></div>
                <div className="flex justify-between text-[var(--text-muted)]"><span>KDV</span><span>{fmt(kdvTotal)}</span></div>
                <div className="h-px bg-[var(--border)]" />
                <div className="flex justify-between font-bold text-[var(--text)] text-base"><span>Genel Toplam</span><span>{fmt(grandTotal)}</span></div>
              </div>
              <div className="space-y-2 pt-2">
                <motion.button whileTap={{ scale: 0.97 }} onClick={() => handleSave('sent')} disabled={saving || !contactId} className="w-full py-2.5 text-sm rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-medium transition-colors disabled:opacity-40">
                  {saving ? 'Kaydediliyor...' : 'Kaydet ve Gönder'}
                </motion.button>
                <motion.button whileTap={{ scale: 0.97 }} onClick={() => handleSave('draft')} disabled={saving || !contactId} className="w-full py-2.5 text-sm rounded-xl border border-[var(--border)] text-[var(--text-muted)] hover:bg-[var(--surface-2)] transition-colors disabled:opacity-40">
                  Taslak Olarak Kaydet
                </motion.button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}

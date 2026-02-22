'use client';

import { useEffect, useState } from 'react';
import { db } from '@/lib/firebase';
import { useAuth } from '@/contexts/AuthContext';
import {
  collection, query, where, onSnapshot,
  addDoc, serverTimestamp, doc, deleteDoc, updateDoc,
} from 'firebase/firestore';
import { Plus, Search, Trash2, AlertTriangle, Package, Edit2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import PageTransition from '@/components/PageTransition';
import SelectWithAdd from '@/components/SelectWithAdd';
import { useCategories } from '@/hooks/useCategories';

const DEFAULT_UNITS = ['Adet', 'Kg', 'Litre', 'Metre', 'Kutu', 'Paket', 'Ton'];

interface Product {
  id: string;
  name: string;
  sku: string;
  stock: number;
  purchasePrice: number;
  sellPrice: number;
  kdv: number;
  category: string;
  brand: string;
  unit: string;
}

const LOW = 10;

const emptyForm = {
  name: '', sku: '', stock: '', purchasePrice: '', sellPrice: '',
  kdv: '18', category: '', brand: '', unit: 'Adet',
};

export default function StokPage() {
  const { user } = useAuth();
  const { byType, add: addCat } = useCategories();
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);

  const cats = byType('product_category').map((c) => c.name);
  const brands = byType('brand').map((c) => c.name);
  const units = [...DEFAULT_UNITS, ...byType('unit').map((c) => c.name).filter((u) => !DEFAULT_UNITS.includes(u))];

  useEffect(() => {
    if (!user) return;
    return onSnapshot(
      query(collection(db, 'products'), where('userId', '==', user.uid)),
      (snap) => setProducts(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Product)))
    );
  }, [user]);

  const filtered = products.filter((p) => {
    const q = search.toLowerCase();
    const matchSearch = p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.brand?.toLowerCase().includes(q);
    const matchCat = !filterCat || p.category === filterCat;
    return matchSearch && matchCat;
  });

  const openAdd = () => { setForm(emptyForm); setEditId(null); setShowForm(true); };
  const openEdit = (p: Product) => {
    setForm({ name: p.name, sku: p.sku, stock: String(p.stock), purchasePrice: String(p.purchasePrice), sellPrice: String(p.sellPrice), kdv: String(p.kdv ?? 18), category: p.category ?? '', brand: p.brand ?? '', unit: p.unit ?? 'Adet' });
    setEditId(p.id);
    setShowForm(true);
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.sku.trim() || !user) return;
    setLoading(true);
    const data = {
      name: form.name.trim(),
      sku: form.sku.trim().toUpperCase(),
      stock: Number(form.stock) || 0,
      purchasePrice: Number(form.purchasePrice) || 0,
      sellPrice: Number(form.sellPrice) || 0,
      kdv: Number(form.kdv) || 18,
      category: form.category,
      brand: form.brand,
      unit: form.unit,
      userId: user.uid,
    };
    if (editId) {
      await updateDoc(doc(db, 'products', editId), data);
    } else {
      await addDoc(collection(db, 'products'), { ...data, createdAt: serverTimestamp() });
    }
    setShowForm(false);
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bu ürünü silmek istediğinize emin misiniz?')) return;
    await deleteDoc(doc(db, 'products', id));
  };

  const handleStockUpdate = async (id: string, delta: number, current: number) => {
    await updateDoc(doc(db, 'products', id), { stock: Math.max(0, current + delta) });
  };

  const fmt = (n: number) =>
    new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(n);

  const lowCount = products.filter((p) => p.stock < LOW).length;

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold text-[var(--text)]">Stok</h1>
            <p className="text-sm text-[var(--text-muted)] mt-1">{products.length} ürün</p>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            {lowCount > 0 && (
              <div className="flex items-center gap-2 px-3 py-2 bg-amber-500/15 border border-amber-500/30 text-amber-400 text-xs font-medium rounded-xl">
                <AlertTriangle size={14} /> {lowCount} ürün kritik stokta
              </div>
            )}
            <motion.button whileTap={{ scale: 0.97 }} onClick={openAdd} className="flex items-center gap-2 px-4 py-2 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-medium rounded-xl transition-colors">
              <Plus size={16} /> Yeni Ürün
            </motion.button>
          </div>
        </div>

        <div className="flex gap-3 flex-wrap">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Ürün, SKU veya marka..." className="pl-9 pr-4 py-2 text-sm rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40 w-64" />
          </div>
          <div className="flex gap-2 flex-wrap items-center">
            <button onClick={() => setFilterCat('')} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${!filterCat ? 'bg-[var(--accent)] text-white' : 'bg-[var(--surface)] border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'}`}>Tümü</button>
            {cats.map((c) => (
              <button key={c} onClick={() => setFilterCat(c === filterCat ? '' : c)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${filterCat === c ? 'bg-[var(--accent)] text-white' : 'bg-[var(--surface)] border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'}`}>{c}</button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-x-auto">
          <table className="w-full text-sm min-w-[800px]">
            <thead>
              <tr className="border-b border-[var(--border)]">
                {['Ürün', 'SKU', 'Marka', 'Kategori', 'Birim', 'Stok', 'Alış', 'Satış', 'KDV', 'Kar', ''].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wide whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {filtered.length === 0 && (
                  <tr><td colSpan={11} className="px-4 py-12 text-center text-[var(--text-muted)]"><Package size={32} className="mx-auto mb-2 opacity-30" /><p className="text-sm">Ürün bulunamadı</p></td></tr>
                )}
                {filtered.map((p) => {
                  const isLow = p.stock < LOW;
                  const margin = p.sellPrice > 0 ? (((p.sellPrice - p.purchasePrice) / p.sellPrice) * 100).toFixed(1) : '0';
                  return (
                    <motion.tr key={p.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface-2)] transition-colors group">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-[var(--text)]">{p.name}</span>
                          {isLow && <span className="flex items-center gap-1 px-1.5 py-0.5 bg-amber-500/15 text-amber-400 text-xs rounded-md font-medium"><AlertTriangle size={10} />Düşük</span>}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-[var(--text-muted)]">{p.sku}</td>
                      <td className="px-4 py-3 text-[var(--text-muted)] text-xs">{p.brand || '-'}</td>
                      <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-full text-xs bg-[var(--surface-2)] text-[var(--text-muted)]">{p.category || '-'}</span></td>
                      <td className="px-4 py-3 text-xs text-[var(--text-muted)]">{p.unit || 'Adet'}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <button onClick={() => handleStockUpdate(p.id, -1, p.stock)} className="w-6 h-6 rounded-lg border border-[var(--border)] flex items-center justify-center text-[var(--text-muted)] hover:bg-[var(--surface-2)] text-xs font-bold">-</button>
                          <span className={`font-semibold min-w-[2rem] text-center text-sm ${isLow ? 'text-amber-400' : 'text-[var(--text)]'}`}>{p.stock}</span>
                          <button onClick={() => handleStockUpdate(p.id, 1, p.stock)} className="w-6 h-6 rounded-lg border border-[var(--border)] flex items-center justify-center text-[var(--text-muted)] hover:bg-[var(--surface-2)] text-xs font-bold">+</button>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-[var(--text-muted)] text-xs">{fmt(p.purchasePrice)}</td>
                      <td className="px-4 py-3 font-medium text-[var(--text)] text-xs">{fmt(p.sellPrice)}</td>
                      <td className="px-4 py-3 text-xs text-[var(--text-muted)]">%{p.kdv ?? 18}</td>
                      <td className="px-4 py-3"><span className={`text-xs font-medium px-2 py-0.5 rounded-full ${Number(margin) >= 20 ? 'bg-emerald-500/15 text-emerald-400' : 'bg-[var(--surface-2)] text-[var(--text-muted)]'}`}>%{margin}</span></td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <motion.button whileTap={{ scale: 0.9 }} onClick={() => openEdit(p)} className="p-1.5 rounded-lg hover:bg-[var(--accent)]/15 text-[var(--accent)] transition-colors"><Edit2 size={14} /></motion.button>
                          <motion.button whileTap={{ scale: 0.9 }} onClick={() => handleDelete(p.id)} className="p-1.5 rounded-lg hover:bg-red-500/15 text-red-400 transition-colors"><Trash2 size={14} /></motion.button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={(e) => e.target === e.currentTarget && setShowForm(false)}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 w-full max-w-lg shadow-2xl overflow-y-auto max-h-[90vh]">
              <h2 className="text-lg font-semibold text-[var(--text)] mb-5">{editId ? 'Ürünü Düzenle' : 'Yeni Ürün Ekle'}</h2>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-[var(--text-muted)]">Ürün Adı *</label>
                    <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ürün adı" className="mt-1 w-full px-3 py-2.5 text-sm rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-[var(--text-muted)]">SKU *</label>
                    <input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value.toUpperCase() })} placeholder="PRD-001" className="mt-1 w-full px-3 py-2.5 text-sm rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40 font-mono" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <SelectWithAdd label="Marka" value={form.brand} onChange={(v) => setForm({ ...form, brand: v })} options={brands} onAdd={(v) => addCat(v, 'brand')} placeholder="Marka seç" />
                  <SelectWithAdd label="Kategori" value={form.category} onChange={(v) => setForm({ ...form, category: v })} options={cats} onAdd={(v) => addCat(v, 'product_category')} placeholder="Kategori seç" />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <SelectWithAdd label="Birim" value={form.unit} onChange={(v) => setForm({ ...form, unit: v })} options={units} onAdd={(v) => addCat(v, 'unit')} placeholder="Birim seç" />
                  <div>
                    <label className="text-xs font-medium text-[var(--text-muted)]">Başlangıç Stok</label>
                    <input value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} type="number" min="0" className="mt-1 w-full px-3 py-2.5 text-sm rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-[var(--text-muted)]">KDV %</label>
                    <select value={form.kdv} onChange={(e) => setForm({ ...form, kdv: e.target.value })} className="mt-1 w-full px-3 py-2.5 text-sm rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40">
                      {['0', '1', '8', '10', '18', '20'].map((r) => <option key={r} value={r}>%{r}</option>)}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-[var(--text-muted)]">Alış Fiyatı (₺)</label>
                    <input value={form.purchasePrice} onChange={(e) => setForm({ ...form, purchasePrice: e.target.value })} type="number" min="0" step="0.01" className="mt-1 w-full px-3 py-2.5 text-sm rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-[var(--text-muted)]">Satış Fiyatı (₺)</label>
                    <input value={form.sellPrice} onChange={(e) => setForm({ ...form, sellPrice: e.target.value })} type="number" min="0" step="0.01" className="mt-1 w-full px-3 py-2.5 text-sm rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40" />
                  </div>
                </div>

                {form.purchasePrice && form.sellPrice && (
                  <div className="p-3 rounded-xl bg-[var(--surface-2)] flex items-center justify-between text-xs">
                    <span className="text-[var(--text-muted)]">Kar Marjı</span>
                    <span className="font-semibold text-emerald-400">
                      %{(((Number(form.sellPrice) - Number(form.purchasePrice)) / Number(form.sellPrice)) * 100).toFixed(1)}
                      {' '}· {new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(Number(form.sellPrice) - Number(form.purchasePrice))} / adet
                    </span>
                  </div>
                )}
              </div>
              <div className="flex gap-3 mt-5">
                <button onClick={() => setShowForm(false)} className="flex-1 py-2.5 text-sm rounded-xl border border-[var(--border)] text-[var(--text-muted)] hover:bg-[var(--surface-2)] transition-colors">İptal</button>
                <button onClick={handleSave} disabled={loading} className="flex-1 py-2.5 text-sm rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-medium transition-colors disabled:opacity-50">{loading ? 'Kaydediliyor...' : (editId ? 'Güncelle' : 'Kaydet')}</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageTransition>
  );
}

'use client';

import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  label: string;
  value: string;
  onChange: (val: string) => void;
  options: string[];
  onAdd?: (val: string) => Promise<void>;
  placeholder?: string;
}

export default function SelectWithAdd({ label, value, onChange, options, onAdd, placeholder }: Props) {
  const [adding, setAdding] = useState(false);
  const [newVal, setNewVal] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAdd = async () => {
    if (!newVal.trim() || !onAdd) return;
    setLoading(true);
    await onAdd(newVal.trim());
    onChange(newVal.trim());
    setNewVal('');
    setAdding(false);
    setLoading(false);
  };

  return (
    <div className="space-y-1">
      {label && <label className="text-xs font-medium text-[var(--text-muted)]">{label}</label>}
      <div className="flex gap-2">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 px-3 py-2.5 text-sm rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40"
        >
          <option value="">{placeholder ?? `${label} seç`}</option>
          {options.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
        {onAdd && (
          <button
            type="button"
            onClick={() => setAdding(!adding)}
            className="px-3 py-2 rounded-xl border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--accent)] hover:border-[var(--accent)] transition-colors"
            title="Yeni ekle"
          >
            {adding ? <X size={15} /> : <Plus size={15} />}
          </button>
        )}
      </div>
      <AnimatePresence>
        {adding && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="flex gap-2 mt-1">
              <input
                value={newVal}
                onChange={(e) => setNewVal(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
                placeholder={`Yeni ${label.toLowerCase()} adı...`}
                autoFocus
                className="flex-1 px-3 py-2 text-sm rounded-xl bg-[var(--surface-2)] border border-[var(--accent)]/50 text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40"
              />
              <button
                type="button"
                onClick={handleAdd}
                disabled={loading || !newVal.trim()}
                className="px-3 py-2 text-sm rounded-xl bg-[var(--accent)] text-white font-medium hover:bg-[var(--accent-hover)] transition-colors disabled:opacity-40"
              >
                Ekle
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

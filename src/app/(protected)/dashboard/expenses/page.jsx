"use client";

import { useState } from "react";
import { useTransactions } from "@/hooks/useTransactions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/Table";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";

const EXPENSE_CATEGORIES = ["Personel", "Kira", "Fatura", "Diğer"];
const PAYMENT_METHODS = ["Nakit", "Kredi Kartı", "Havale"];

function formatCurrency(value) {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    maximumFractionDigits: 0
  }).format(value || 0);
}

function formatDate(value) {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("tr-TR");
}

export default function ExpensesPage() {
  const { transactions, addTransaction } = useTransactions();
  const recentExpenses = transactions
    .filter(t => t.type === "Gider")
    .slice(0, 20);

  const [form, setForm] = useState({
    category: "Personel",
    amount: "",
    paymentMethod: "Nakit",
    date: new Date().toISOString().substring(0, 10),
    notes: ""
  });
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await addTransaction({
        type: "Gider",
        category: form.category,
        amount: form.amount,
        paymentMethod: form.paymentMethod,
        date: form.date,
        notes: form.notes,
        paymentStatus: "paid"
      });
      setForm(prev => ({
        ...prev,
        amount: "",
        notes: ""
      }));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-base font-semibold text-slate-50">Gider Takibi</h1>
        <p className="mt-1 text-xs text-slate-500">
          Personel, kira ve fatura gibi giderlerinizi hızlıca kaydedin.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-[minmax(0,1.3fr)_minmax(0,2fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Hızlı Gider Girişi</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Kategori</Label>
                  <Select
                    value={form.category}
                    onChange={e =>
                      setForm(prev => ({ ...prev, category: e.target.value }))
                    }
                  >
                    {EXPENSE_CATEGORIES.map(c => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <Label>Tutar</Label>
                  <Input
                    type="number"
                    value={form.amount}
                    onChange={e =>
                      setForm(prev => ({ ...prev, amount: e.target.value }))
                    }
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Ödeme Yöntemi</Label>
                  <Select
                    value={form.paymentMethod}
                    onChange={e =>
                      setForm(prev => ({
                        ...prev,
                        paymentMethod: e.target.value
                      }))
                    }
                  >
                    {PAYMENT_METHODS.map(p => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <Label>Tarih</Label>
                  <Input
                    type="date"
                    value={form.date}
                    onChange={e =>
                      setForm(prev => ({ ...prev, date: e.target.value }))
                    }
                  />
                </div>
              </div>
              <div>
                <Label>Açıklama</Label>
                <Input
                  value={form.notes}
                  onChange={e =>
                    setForm(prev => ({ ...prev, notes: e.target.value }))
                  }
                  placeholder="Örn: Ocak ayı ofis kirası"
                />
              </div>
              <Button
                type="submit"
                disabled={saving}
                className="mt-1 h-8 w-full text-xs"
              >
                {saving ? "Kaydediliyor..." : "Gideri Kaydet"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Son Giderler</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <THead>
                <TR>
                  <TH>Tarih</TH>
                  <TH>Kategori</TH>
                  <TH>Açıklama</TH>
                  <TH className="text-right">Tutar</TH>
                </TR>
              </THead>
              <TBody>
                {recentExpenses.length === 0 ? (
                  <TR>
                    <TD colSpan={4} className="text-xs text-slate-500">
                      Henüz gider kaydı bulunmuyor.
                    </TD>
                  </TR>
                ) : (
                  recentExpenses.map(e => (
                    <TR key={e.id}>
                      <TD className="text-xs">{formatDate(e.date)}</TD>
                      <TD className="text-xs">
                        <Badge variant="danger">{e.category || "-"}</Badge>
                      </TD>
                      <TD className="text-xs">{e.notes || "-"}</TD>
                      <TD className="text-right text-xs">
                        {formatCurrency(e.amount)}
                      </TD>
                    </TR>
                  ))
                )}
              </TBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


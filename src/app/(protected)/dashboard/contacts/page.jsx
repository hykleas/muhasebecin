"use client";

import Link from "next/link";
import { useState } from "react";
import { useContacts } from "@/hooks/useContacts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/Table";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";

export default function ContactsPage() {
  const { contacts, addContact } = useContacts();
  const [form, setForm] = useState({
    name: "",
    type: "customer",
    taxNumber: "",
    address: ""
  });
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await addContact(form);
      setForm({
        name: "",
        type: "customer",
        taxNumber: "",
        address: ""
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-2 md:flex-row md:items-center">
        <div>
          <h1 className="text-base font-semibold text-slate-50">
            Cari Yönetimi
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Müşteri ve tedarikçilerinizin bakiyelerini ve hareketlerini
            yönetin.
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-[minmax(0,1.3fr)_minmax(0,2fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Yeni Cari Ekle</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <Label>Unvan / Ad Soyad</Label>
                <Input
                  value={form.name}
                  onChange={e =>
                    setForm(prev => ({ ...prev, name: e.target.value }))
                  }
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Tür</Label>
                  <Select
                    value={form.type}
                    onChange={e =>
                      setForm(prev => ({ ...prev, type: e.target.value }))
                    }
                  >
                    <option value="customer">Müşteri</option>
                    <option value="vendor">Tedarikçi</option>
                  </Select>
                </div>
                <div>
                  <Label>Vergi No / TCKN</Label>
                  <Input
                    value={form.taxNumber}
                    onChange={e =>
                      setForm(prev => ({ ...prev, taxNumber: e.target.value }))
                    }
                  />
                </div>
              </div>
              <div>
                <Label>Adres</Label>
                <Input
                  value={form.address}
                  onChange={e =>
                    setForm(prev => ({ ...prev, address: e.target.value }))
                  }
                />
              </div>
              <Button
                type="submit"
                disabled={saving}
                className="mt-1 h-8 w-full text-xs"
              >
                {saving ? "Kaydediliyor..." : "Cariyi Kaydet"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Cari Listesi</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <THead>
                <TR>
                  <TH>Cari</TH>
                  <TH>Tür</TH>
                  <TH>Vergi No</TH>
                  <TH className="text-right">İşlemler</TH>
                </TR>
              </THead>
              <TBody>
                {contacts.length === 0 ? (
                  <TR>
                    <TD colSpan={4} className="text-xs text-slate-500">
                      Henüz kayıtlı cari bulunmuyor.
                    </TD>
                  </TR>
                ) : (
                  contacts.map(c => (
                    <TR key={c.id}>
                      <TD className="text-xs">{c.name}</TD>
                      <TD className="text-xs">
                        <Badge variant="default">
                          {c.type === "vendor" ? "Tedarikçi" : "Müşteri"}
                        </Badge>
                      </TD>
                      <TD className="text-xs">{c.taxNumber || "-"}</TD>
                      <TD className="text-right text-xs">
                        <Link
                          href={`/dashboard/contacts/${c.id}`}
                          className="text-[11px] text-sky-400 hover:underline"
                        >
                          Ekstre
                        </Link>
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


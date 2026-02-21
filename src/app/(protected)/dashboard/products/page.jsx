"use client";

import { useState } from "react";
import { useProducts } from "@/hooks/useProducts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/Table";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";

export default function ProductsPage() {
  const { products, lowStockProducts, addProduct } = useProducts();
  const [form, setForm] = useState({
    name: "",
    sku: "",
    barcode: "",
    unit: "Adet",
    buyPrice: "",
    sellPrice: "",
    stockQty: "",
    criticalStock: ""
  });
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await addProduct(form);
      setForm({
        name: "",
        sku: "",
        barcode: "",
        unit: "Adet",
        buyPrice: "",
        sellPrice: "",
        stockQty: "",
        criticalStock: ""
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-base font-semibold text-slate-50">
          Stok Yönetimi
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Ürün kartlarınızı, barkod ve stok seviyelerinizi yönetin.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-[minmax(0,1.3fr)_minmax(0,2fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Yeni Ürün / Stok Kartı</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <Label>Ürün Adı</Label>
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
                  <Label>SKU Kodu</Label>
                  <Input
                    value={form.sku}
                    onChange={e =>
                      setForm(prev => ({ ...prev, sku: e.target.value }))
                    }
                    required
                  />
                </div>
                <div>
                  <Label>Barkod</Label>
                  <Input
                    value={form.barcode}
                    onChange={e =>
                      setForm(prev => ({ ...prev, barcode: e.target.value }))
                    }
                    placeholder="Opsiyonel"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <Label>Birim</Label>
                  <Select
                    value={form.unit}
                    onChange={e =>
                      setForm(prev => ({ ...prev, unit: e.target.value }))
                    }
                  >
                    <option value="Adet">Adet</option>
                    <option value="KG">KG</option>
                    <option value="Metre">Metre</option>
                  </Select>
                </div>
                <div>
                  <Label>Alış Fiyatı</Label>
                  <Input
                    type="number"
                    value={form.buyPrice}
                    onChange={e =>
                      setForm(prev => ({ ...prev, buyPrice: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <Label>Satış Fiyatı</Label>
                  <Input
                    type="number"
                    value={form.sellPrice}
                    onChange={e =>
                      setForm(prev => ({ ...prev, sellPrice: e.target.value }))
                    }
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Stok Miktarı</Label>
                  <Input
                    type="number"
                    value={form.stockQty}
                    onChange={e =>
                      setForm(prev => ({ ...prev, stockQty: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <Label>Kritik Stok Sınırı</Label>
                  <Input
                    type="number"
                    value={form.criticalStock}
                    onChange={e =>
                      setForm(prev => ({
                        ...prev,
                        criticalStock: e.target.value
                      }))
                    }
                  />
                </div>
              </div>
              <Button
                type="submit"
                disabled={saving}
                className="mt-1 h-8 w-full text-xs"
              >
                {saving ? "Kaydediliyor..." : "Ürünü Kaydet"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-3">
          <Card>
            <CardHeader>
              <CardTitle>Stok Listesi</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <THead>
                  <TR>
                    <TH>Ürün</TH>
                    <TH>SKU</TH>
                    <TH>Stok</TH>
                    <TH>Fiyat</TH>
                  </TR>
                </THead>
                <TBody>
                  {products.length === 0 ? (
                    <TR>
                      <TD colSpan={4} className="text-xs text-slate-500">
                        Henüz stok kartı oluşturulmamış.
                      </TD>
                    </TR>
                  ) : (
                    products.map(p => {
                      const isLow =
                        p.criticalStock > 0 &&
                        Number(p.stockQty || 0) <= p.criticalStock;
                      return (
                        <TR
                          key={p.id}
                          className={isLow ? "bg-red-950/20" : undefined}
                        >
                          <TD className="text-xs">
                            <div className="flex flex-col gap-0.5">
                              <span>{p.name}</span>
                              {p.barcode && (
                                <span className="text-[10px] text-slate-500">
                                  Barkod: {p.barcode}
                                </span>
                              )}
                            </div>
                          </TD>
                          <TD className="text-xs">{p.sku}</TD>
                          <TD className="text-xs">
                            <div className="flex flex-col gap-0.5">
                              <span>
                                {p.stockQty} {p.unit}
                              </span>
                              {p.criticalStock > 0 && (
                                <span className="text-[10px] text-slate-500">
                                  Kritik: {p.criticalStock}
                                </span>
                              )}
                            </div>
                          </TD>
                          <TD className="text-xs">
                            <div className="flex flex-col gap-0.5">
                              <span className="text-emerald-300">
                                {Number(p.sellPrice || 0).toLocaleString(
                                  "tr-TR"
                                )}{" "}
                                ₺
                              </span>
                              <span className="text-[10px] text-slate-500">
                                Alış:{" "}
                                {Number(p.buyPrice || 0).toLocaleString(
                                  "tr-TR"
                                )}{" "}
                                ₺
                              </span>
                            </div>
                          </TD>
                        </TR>
                      );
                    })
                  )}
                </TBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Stock Alert</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-xs">
              {lowStockProducts.length === 0 ? (
                <p className="text-slate-500">
                  Kritik seviyenin altında stok bulunmuyor.
                </p>
              ) : (
                lowStockProducts.map(p => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between rounded-md border border-red-900 bg-red-950/40 px-2 py-1"
                  >
                    <div className="text-[11px] text-red-200">
                      {p.name} ({p.sku})
                    </div>
                    <div className="text-[11px] text-red-300">
                      {p.stockQty} / {p.criticalStock} {p.unit}
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}


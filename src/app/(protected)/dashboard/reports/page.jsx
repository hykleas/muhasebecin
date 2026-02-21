"use client";

import { useState } from "react";
import { useProfitReport } from "@/hooks/useProfitReport";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/Table";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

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

export default function ReportsPage() {
  const today = new Date();
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)
    .toISOString()
    .substring(0, 10);
  const todayStr = today.toISOString().substring(0, 10);

  const [filters, setFilters] = useState({
    startDate: startOfMonth,
    endDate: todayStr
  });

  const report = useProfitReport(filters);

  function handleSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    setFilters({
      startDate: formData.get("startDate"),
      endDate: formData.get("endDate")
    });
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-base font-semibold text-slate-50">
          Kar / Zarar Raporu
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Belirli tarih aralığında gelir, gider ve net karınızı görüntüleyin.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid gap-3 rounded-md border border-slate-800 bg-slate-950/40 p-3 text-xs md:grid-cols-[repeat(3,minmax(0,1fr))_auto]"
      >
        <div className="space-y-1">
          <label className="text-[11px] text-slate-400">Başlangıç Tarihi</label>
          <Input
            type="date"
            name="startDate"
            defaultValue={filters.startDate}
          />
        </div>
        <div className="space-y-1">
          <label className="text-[11px] text-slate-400">Bitiş Tarihi</label>
          <Input type="date" name="endDate" defaultValue={filters.endDate} />
        </div>
        <div className="space-y-1">
          <label className="text-[11px] text-slate-400">Özet</label>
          <div className="text-[11px] text-slate-300">
            {formatDate(filters.startDate)} - {formatDate(filters.endDate)}
          </div>
        </div>
        <div className="flex items-end">
          <Button type="submit" className="h-8 w-full text-xs">
            Raporu Getir
          </Button>
        </div>
      </form>

      <div className="grid gap-4 md:grid-cols-[minmax(0,1.1fr)_minmax(0,2fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Özet</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-3 gap-3 text-xs">
            <div>
              <div className="text-[11px] text-slate-400">Toplam Gelir</div>
              <div className="mt-1 text-sm font-semibold text-emerald-300">
                {formatCurrency(report.income)}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-400">Toplam Gider</div>
              <div className="mt-1 text-sm font-semibold text-red-300">
                {formatCurrency(report.expense)}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-400">Net Kar</div>
              <div
                className={`mt-1 text-sm font-semibold ${
                  (report.net || 0) >= 0
                    ? "text-emerald-300"
                    : "text-red-300"
                }`}
              >
                {formatCurrency(report.net)}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Hareket Dökümü</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <THead>
                <TR>
                  <TH>Tarih</TH>
                  <TH>Tür</TH>
                  <TH>Açıklama</TH>
                  <TH className="text-right">Tutar</TH>
                </TR>
              </THead>
              <TBody>
                {report.rows.length === 0 ? (
                  <TR>
                    <TD colSpan={4} className="text-xs text-slate-500">
                      Bu tarih aralığında hareket bulunmuyor.
                    </TD>
                  </TR>
                ) : (
                  report.rows.map(t => (
                    <TR key={t.id}>
                      <TD className="text-xs">{formatDate(t.date)}</TD>
                      <TD className="text-xs">
                        <Badge
                          variant={
                            t.type === "Gelir" || t.type === "Satış"
                              ? "success"
                              : "danger"
                          }
                        >
                          {t.type}
                        </Badge>
                      </TD>
                      <TD className="text-xs">{t.notes || "-"}</TD>
                      <TD className="text-right text-xs">
                        {formatCurrency(t.amount)}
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


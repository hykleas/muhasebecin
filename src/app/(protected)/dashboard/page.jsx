"use client";

import { DashboardCards } from "@/components/dashboard/DashboardCards";
import { DashboardChart } from "@/components/dashboard/DashboardChart";
import { useTransactions } from "@/hooks/useTransactions";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/Table";
import { Badge } from "@/components/ui/Badge";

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

export default function DashboardPage() {
  const { transactions, totals } = useTransactions({ limit: 5 });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-base font-semibold text-slate-50">
          Genel Bakış
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Şirketinizin satış, gider ve nakit akışını tek panelden takip edin.
        </p>
      </div>

      <DashboardCards totals={totals} />

      <div className="grid gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,1.1fr)]">
        <DashboardChart data={totals.monthly} />

        <div className="rounded-md border border-slate-800 bg-slate-950/40 p-3">
          <div className="mb-2 flex items-center justify-between">
            <div className="text-xs font-medium text-slate-200">
              Son 5 İşlem
            </div>
          </div>
          <Table>
            <THead>
              <TR>
                <TH>Tarih</TH>
                <TH>Tür</TH>
                <TH>Tutar</TH>
                <TH>Ödeme</TH>
              </TR>
            </THead>
            <TBody>
              {transactions.length === 0 ? (
                <TR>
                  <TD colSpan={4} className="text-xs text-slate-500">
                    Henüz hareket bulunmuyor.
                  </TD>
                </TR>
              ) : (
                transactions.map(t => (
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
                    <TD className="text-xs">{formatCurrency(t.amount)}</TD>
                    <TD className="text-xs">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-[11px] text-slate-300">
                          {t.paymentMethod}
                        </span>
                        {t.paymentStatus === "pending" && (
                          <span className="text-[10px] text-amber-400">
                            Bekliyor
                          </span>
                        )}
                      </div>
                    </TD>
                  </TR>
                ))
              )}
            </TBody>
          </Table>
        </div>
      </div>
    </div>
  );
}


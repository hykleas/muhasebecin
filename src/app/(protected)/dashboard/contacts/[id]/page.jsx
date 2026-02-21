"use client";

import { useParams } from "next/navigation";
import { useContacts } from "@/hooks/useContacts";
import { useTransactions } from "@/hooks/useTransactions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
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

export default function ContactDetailPage() {
  const params = useParams();
  const contactId = params.id;
  const { contacts } = useContacts();
  const { transactions } = useTransactions({ contactId });

  const contact = contacts.find(c => c.id === contactId);

  const totals = transactions.reduce(
    (acc, t) => {
      const amount = Number(t.amount || 0);
      if (t.type === "Gelir" || t.type === "Satış") {
        acc.credit += amount;
      } else {
        acc.debit += amount;
      }
      return acc;
    },
    { debit: 0, credit: 0 }
  );

  const balance = totals.debit - totals.credit;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-base font-semibold text-slate-50">
          Cari Ekstresi
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Seçili carinin tüm hareket dökümü.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-[minmax(0,1.2fr)_minmax(0,2fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Cari Özeti</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div>
              <div className="text-[11px] text-slate-400">Unvan</div>
              <div className="text-sm font-medium text-slate-100">
                {contact?.name || "-"}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-[11px] text-slate-400">Tür</div>
                <Badge variant="default">
                  {contact?.type === "vendor" ? "Tedarikçi" : "Müşteri"}
                </Badge>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">Vergi No</div>
                <div className="text-xs text-slate-200">
                  {contact?.taxNumber || "-"}
                </div>
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-400">Adres</div>
              <div className="text-xs text-slate-200">
                {contact?.address || "-"}
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 pt-2">
              <div>
                <div className="text-[11px] text-slate-400">Toplam Borç</div>
                <div className="text-xs text-red-300">
                  {formatCurrency(totals.debit)}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">Toplam Alacak</div>
                <div className="text-xs text-emerald-300">
                  {formatCurrency(totals.credit)}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">Bakiye</div>
                <div
                  className={`text-xs ${
                    balance >= 0 ? "text-red-300" : "text-emerald-300"
                  }`}
                >
                  {formatCurrency(balance)}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Hareket Listesi</CardTitle>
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
                {transactions.length === 0 ? (
                  <TR>
                    <TD colSpan={4} className="text-xs text-slate-500">
                      Bu cariye ait hareket bulunmuyor.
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


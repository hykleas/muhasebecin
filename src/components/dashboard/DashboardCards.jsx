"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";

function formatCurrency(value) {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    maximumFractionDigits: 0
  }).format(value || 0);
}

export function DashboardCards({ totals }) {
  return (
    <div className="grid gap-3 md:grid-cols-4">
      <Card>
        <CardHeader>
          <CardTitle>Toplam Satış</CardTitle>
        </CardHeader>
        <CardContent className="text-xl font-semibold text-emerald-300">
          {formatCurrency(totals.totalSales)}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Toplam Gider</CardTitle>
        </CardHeader>
        <CardContent className="text-xl font-semibold text-red-300">
          {formatCurrency(totals.totalExpense)}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Net Kar</CardTitle>
        </CardHeader>
        <CardContent
          className={`text-xl font-semibold ${
            (totals.netProfit || 0) >= 0 ? "text-emerald-300" : "text-red-300"
          }`}
        >
          {formatCurrency(totals.netProfit)}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Bekleyen Ödemeler</CardTitle>
        </CardHeader>
        <CardContent className="text-xl font-semibold text-amber-300">
          {formatCurrency(totals.pending)}
        </CardContent>
      </Card>
    </div>
  );
}


import { useMemo } from "react";
import { useTransactions } from "./useTransactions";

export function useProfitReport({ startDate, endDate }) {
  const { transactions } = useTransactions();

  const report = useMemo(() => {
    if (!startDate || !endDate) {
      return {
        income: 0,
        expense: 0,
        net: 0,
        rows: []
      };
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);

    let income = 0;
    let expense = 0;
    const rows = [];

    for (const t of transactions) {
      const d = new Date(t.date || t.createdAt);
      if (Number.isNaN(d.getTime())) continue;
      if (d < start || d > end) continue;

      const amount = Number(t.amount || 0);
      if (t.type === "Gelir" || t.type === "Satış") {
        income += amount;
      } else if (t.type === "Gider" || t.type === "Alış") {
        expense += amount;
      }

      rows.push(t);
    }

    const net = income - expense;

    return { income, expense, net, rows };
  }, [transactions, startDate, endDate]);

  return report;
}


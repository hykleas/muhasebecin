import { useEffect, useMemo, useState } from "react";
import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  where
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";

// type: Gelir, Gider, Satış, Alış
// paymentMethod: Nakit, Kredi Kartı, Havale

export function useTransactions({ contactId, limit } = {}) {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const base = [
      collection(db, "Transactions"),
      where("userId", "==", user.uid)
    ];

    if (contactId) {
      base.push(where("contactId", "==", contactId));
    }

    base.push(orderBy("date", "desc"));

    const q = query(...base);

    const unsub = onSnapshot(q, snapshot => {
      let docs = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      if (limit) {
        docs = docs.slice(0, limit);
      }
      setTransactions(docs);
      setLoading(false);
    });

    return () => unsub();
  }, [user, contactId, limit]);

  async function addTransaction(payload) {
    if (!user) return;

    const ref = await addDoc(collection(db, "Transactions"), {
      userId: user.uid,
      type: payload.type, // Gelir | Gider | Satış | Alış
      paymentMethod: payload.paymentMethod,
      amount: Number(payload.amount || 0),
      date: payload.date || new Date().toISOString(),
      contactId: payload.contactId || null,
      contactName: payload.contactName || "",
      productId: payload.productId || null,
      productName: payload.productName || "",
      category: payload.category || null,
      notes: payload.notes || "",
      paymentStatus: payload.paymentStatus || "paid", // paid | pending
      createdAt: new Date().toISOString()
    });

    return ref.id;
  }

  async function updateTransaction(id, payload) {
    const ref = doc(db, "Transactions", id);
    await updateDoc(ref, payload);
  }

  const totals = useMemo(() => {
    let totalSales = 0;
    let totalExpense = 0;
    let pending = 0;

    const monthKey = d => {
      const date = new Date(d);
      if (Number.isNaN(date.getTime())) return "unknown";
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    };

    const monthlyMap = {};

    for (const t of transactions) {
      const amount = Number(t.amount || 0);
      const key = monthKey(t.date || t.createdAt);
      if (!monthlyMap[key]) {
        monthlyMap[key] = { month: key, income: 0, expense: 0 };
      }

      if (t.type === "Gelir" || t.type === "Satış") {
        totalSales += amount;
        monthlyMap[key].income += amount;
      } else if (t.type === "Gider" || t.type === "Alış") {
        totalExpense += amount;
        monthlyMap[key].expense += amount;
      }

      if (t.paymentStatus === "pending") {
        pending += amount;
      }
    }

    const netProfit = totalSales - totalExpense;
    const monthly = Object.values(monthlyMap).sort((a, b) =>
      a.month.localeCompare(b.month)
    );

    return {
      totalSales,
      totalExpense,
      netProfit,
      pending,
      monthly
    };
  }, [transactions]);

  return {
    transactions,
    loading,
    addTransaction,
    updateTransaction,
    totals
  };
}


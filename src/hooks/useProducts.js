import { useEffect, useMemo, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  where
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";

export function useProducts() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, "Products"),
      where("userId", "==", user.uid),
      orderBy("name", "asc")
    );

    const unsub = onSnapshot(q, snapshot => {
      const rows = snapshot.docs.map(d => ({
        id: d.id,
        ...d.data()
      }));
      setProducts(rows);
      setLoading(false);
    });

    return () => unsub();
  }, [user]);

  async function addProduct(payload) {
    if (!user) return;
    const ref = await addDoc(collection(db, "Products"), {
      userId: user.uid,
      name: payload.name,
      sku: payload.sku,
      barcode: payload.barcode || "",
      unit: payload.unit || "Adet",
      buyPrice: Number(payload.buyPrice || 0),
      sellPrice: Number(payload.sellPrice || 0),
      stockQty: Number(payload.stockQty || 0),
      criticalStock: Number(payload.criticalStock || 0),
      createdAt: new Date().toISOString()
    });
    return ref.id;
  }

  async function updateProduct(id, payload) {
    const ref = doc(db, "Products", id);
    await updateDoc(ref, payload);
  }

  async function deleteProduct(id) {
    const ref = doc(db, "Products", id);
    await deleteDoc(ref);
  }

  const lowStockProducts = useMemo(
    () =>
      products.filter(
        p =>
          typeof p.criticalStock === "number" &&
          p.criticalStock > 0 &&
          Number(p.stockQty || 0) <= p.criticalStock
      ),
    [products]
  );

  return {
    products,
    loading,
    lowStockProducts,
    addProduct,
    updateProduct,
    deleteProduct
  };
}


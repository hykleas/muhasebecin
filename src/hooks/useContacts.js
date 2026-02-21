import { useEffect, useState } from "react";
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

export function useContacts() {
  const { user } = useAuth();
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, "Contacts"),
      where("userId", "==", user.uid),
      orderBy("name", "asc")
    );

    const unsub = onSnapshot(q, snapshot => {
      const rows = snapshot.docs.map(d => ({
        id: d.id,
        ...d.data()
      }));
      setContacts(rows);
      setLoading(false);
    });

    return () => unsub();
  }, [user]);

  async function addContact(payload) {
    if (!user) return;
    const ref = await addDoc(collection(db, "Contacts"), {
      userId: user.uid,
      name: payload.name,
      type: payload.type || "customer", // customer | vendor
      taxNumber: payload.taxNumber || "",
      address: payload.address || "",
      phone: payload.phone || "",
      email: payload.email || "",
      balanceDebit: payload.balanceDebit || 0,
      balanceCredit: payload.balanceCredit || 0,
      createdAt: new Date().toISOString()
    });
    return ref.id;
  }

  async function updateContact(id, payload) {
    const ref = doc(db, "Contacts", id);
    await updateDoc(ref, payload);
  }

  async function deleteContact(id) {
    const ref = doc(db, "Contacts", id);
    await deleteDoc(ref);
  }

  return {
    contacts,
    loading,
    addContact,
    updateContact,
    deleteContact
  };
}


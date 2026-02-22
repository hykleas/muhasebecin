'use client';
import { useEffect, useState } from 'react';
import { db } from '@/lib/firebase';
import { collection, query, where, onSnapshot, addDoc, serverTimestamp, deleteDoc, doc } from 'firebase/firestore';
import { useAuth } from '@/contexts/AuthContext';

export interface Category {
  id: string;
  name: string;
  type: 'product_category' | 'brand' | 'unit';
}

export function useCategories() {
  const { user } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    if (!user) return;
    return onSnapshot(
      query(collection(db, 'categories'), where('userId', '==', user.uid)),
      (snap) => setCategories(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Category)))
    );
  }, [user]);

  const add = async (name: string, type: Category['type']) => {
    if (!user || !name.trim()) return;
    await addDoc(collection(db, 'categories'), {
      name: name.trim(),
      type,
      userId: user.uid,
      createdAt: serverTimestamp(),
    });
  };

  const remove = async (id: string) => {
    await deleteDoc(doc(db, 'categories', id));
  };

  const byType = (type: Category['type']) => categories.filter((c) => c.type === type);

  return { categories, add, remove, byType };
}

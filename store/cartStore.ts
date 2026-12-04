import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ITEMS_BY_ID } from '@/data/wateenData';
import { persistStorage, STORAGE_KEYS } from './storage';

/** سلة حاسبة المختبر — تُحفظ محلياً بين الجلسات. */
interface CartState {
  ids: string[];
  has: (id: string) => boolean;
  toggle: (id: string) => boolean; // يعيد true إذا أُضيف
  add: (id: string) => void;
  remove: (id: string) => void;
  removeMany: (ids: string[]) => void;
  clear: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      ids: [],
      has: (id) => get().ids.includes(id),
      toggle: (id) => {
        const inCart = get().ids.includes(id);
        set({ ids: inCart ? get().ids.filter((x) => x !== id) : [...get().ids, id] });
        return !inCart;
      },
      add: (id) => {
        if (!get().ids.includes(id) && ITEMS_BY_ID[id]) set({ ids: [...get().ids, id] });
      },
      remove: (id) => set({ ids: get().ids.filter((x) => x !== id) }),
      removeMany: (ids) => set({ ids: get().ids.filter((x) => !ids.includes(x)) }),
      clear: () => set({ ids: [] }),
    }),
    {
      name: STORAGE_KEYS.cart,
      storage: persistStorage,
      version: 1,
      partialize: (s) => ({ ids: s.ids }),
      // تجاهل أي عناصر قديمة لم تعد موجودة في الكتالوج
      merge: (persisted, current) => ({
        ...current,
        ids: ((persisted as { ids?: string[] })?.ids ?? []).filter((id) => ITEMS_BY_ID[id]),
      }),
    },
  ),
);

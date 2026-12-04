import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { PaymentMethod } from '@/data/types';
import { persistStorage, STORAGE_KEYS } from './storage';

export interface SavedPatient {
  name: string;
  phone: string;
  city: string;
  district: string;
}

export interface BookingRecord {
  id: string; // WT-YYMMDD-XXXXX
  itemIds: string[];
  itemNames: string[];
  date: string; // YYYY-MM-DD
  hour: number | null; // null = زيارة عاجلة
  timeLabel: string;
  express: boolean;
  city: string;
  district: string;
  street: string;
  patientName: string;
  phone: string;
  payment: PaymentMethod;
  paymentLabel: string;
  coupon: string | null;
  subtotal: number;
  collectionFee: number;
  expressFee: number;
  discount: number;
  vat: number;
  total: number;
  fastingHours: number;
  createdAt: string; // ISO
}

const MAX_HISTORY = 20;

interface HistoryState {
  bookings: BookingRecord[];
  patient: SavedPatient | null;
  addBooking: (b: BookingRecord) => void;
  removeBooking: (id: string) => void;
  savePatient: (p: SavedPatient) => void;
  clearAll: () => void;
}

/** سجل الحجوزات وبيانات المريض المحفوظة محلياً. */
export const useHistoryStore = create<HistoryState>()(
  persist(
    (set, get) => ({
      bookings: [],
      patient: null,
      addBooking: (b) => set({ bookings: [b, ...get().bookings.filter((x) => x.id !== b.id)].slice(0, MAX_HISTORY) }),
      removeBooking: (id) => set({ bookings: get().bookings.filter((x) => x.id !== id) }),
      savePatient: (p) => set({ patient: p }),
      clearAll: () => set({ bookings: [], patient: null }),
    }),
    { name: STORAGE_KEYS.history, storage: persistStorage, version: 1 },
  ),
);

export const findBooking = (id: string) => useHistoryStore.getState().bookings.find((b) => b.id === id);

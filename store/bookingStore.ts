import { useMemo } from 'react';
import { create } from 'zustand';
import { useShallow } from 'zustand/react/shallow';
import { CITIES_BY_NAME, PAYMENT_METHODS } from '@/data/wateenData';
import type { CategoryId, PaymentMethod } from '@/data/types';
import { bookingTotals, maxFastingHours, validateCoupon, type CouponCode } from '@/utils/pricing';
import { isoDate, prettyDate, slotLabel } from '@/utils/format';
import { generateReference } from '@/utils/reference';
import {
  hasErrors,
  validateLocation,
  validatePatient,
  validateSchedule,
  type FieldErrors,
} from '@/utils/validation';
import { useHistoryStore, type BookingRecord } from './historyStore';
import { useCartStore } from './cartStore';

export type BookingStep = 1 | 2 | 3 | 4 | 5;
export type AddressType = 'home' | 'work' | 'other';

export interface BookingDraft {
  step: BookingStep;
  // الخطوة 1
  itemIds: string[];
  filter: 'all' | CategoryId;
  query: string;
  // الخطوة 2
  gps: { lat: number; lng: number } | null;
  city: string;
  district: string;
  addressType: AddressType;
  street: string;
  building: string;
  accessNote: string;
  // الخطوة 3
  express: boolean;
  date: string;
  hour: number | null;
  // الخطوة 4
  forWhom: 'self' | 'other';
  name: string;
  phone: string;
  age: string;
  gender: '' | 'm' | 'f';
  nationalId: string;
  medicalNotes: string;
  sameGender: boolean;
  consent: boolean;
  // الخطوة 5
  couponInput: string;
  coupon: CouponCode | null;
  payment: PaymentMethod;
  terms: boolean;
}

interface BookingState extends BookingDraft {
  errors: FieldErrors;
  submitting: boolean;
  /** آخر حجز مؤكد (لشاشة التأكيد) */
  confirmed: BookingRecord | null;

  start: (opts?: { itemIds?: string[]; category?: CategoryId; city?: string }) => void;
  set: <K extends keyof BookingDraft>(key: K, value: BookingDraft[K]) => void;
  patch: (p: Partial<BookingDraft>) => void;
  toggleItem: (id: string) => void;
  removeItem: (id: string) => void;
  setCity: (city: string) => void;
  setForWhom: (w: 'self' | 'other') => void;
  selectDate: (date: string) => void;
  toggleExpress: () => void;
  applyCoupon: () => { ok: boolean; message: string };
  removeCoupon: () => void;
  /** يزيل FIRST50 تلقائياً إذا نزل المجموع عن 200 ر.س */
  revalidateCoupon: () => void;
  clearError: (key: string) => void;
  validateStep: (step?: BookingStep) => boolean;
  next: () => boolean;
  back: () => void;
  goTo: (step: BookingStep) => void;
  submit: () => Promise<BookingRecord | null>;
  reset: () => void;
}

const emptyDraft = (): BookingDraft => ({
  step: 1,
  itemIds: [],
  filter: 'all',
  query: '',
  gps: null,
  city: '',
  district: '',
  addressType: 'home',
  street: '',
  building: '',
  accessNote: '',
  express: false,
  date: '',
  hour: null,
  forWhom: 'self',
  name: '',
  phone: '',
  age: '',
  gender: '',
  nationalId: '',
  medicalNotes: '',
  sameGender: false,
  consent: false,
  couponInput: '',
  coupon: null,
  payment: 'mada',
  terms: false,
});

export const timeLabelOf = (s: Pick<BookingDraft, 'express' | 'hour'>) =>
  s.express ? 'زيارة عاجلة — خلال 90 دقيقة' : s.hour !== null ? slotLabel(s.hour) : '';

/** حالة مسار الحجز (5 خطوات) مع التحقق والملخص المالي الحي. */
export const useBookingStore = create<BookingState>()((set, get) => ({
  ...emptyDraft(),
  errors: {},
  submitting: false,
  confirmed: null,

  start: (opts = {}) => {
    const saved = useHistoryStore.getState().patient;
    const draft = emptyDraft();
    draft.itemIds = opts.itemIds ?? [];
    if (opts.category) draft.filter = opts.category;
    if (saved) {
      draft.name = saved.name;
      draft.phone = saved.phone;
      if (CITIES_BY_NAME[saved.city]) {
        draft.city = saved.city;
        draft.district = CITIES_BY_NAME[saved.city].districts.includes(saved.district) ? saved.district : '';
      }
    }
    if (opts.city && CITIES_BY_NAME[opts.city]) {
      draft.city = opts.city;
      draft.district = '';
    }
    set({ ...draft, errors: {}, submitting: false, confirmed: null });
  },

  set: (key, value) => set({ [key]: value } as Partial<BookingState>),
  patch: (p) => set(p),

  toggleItem: (id) => {
    const ids = get().itemIds;
    set({ itemIds: ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id] });
    get().clearError('items');
    get().revalidateCoupon();
  },

  removeItem: (id) => {
    set({ itemIds: get().itemIds.filter((x) => x !== id) });
    get().revalidateCoupon();
    if (!get().itemIds.length) set({ step: 1 });
  },

  setCity: (city) => {
    set({ city, district: '' });
    get().clearError('city');
  },

  setForWhom: (w) => {
    if (w === 'other') {
      set({ forWhom: w, name: '', age: '', gender: '', nationalId: '' });
    } else {
      const saved = useHistoryStore.getState().patient;
      set({ forWhom: w, name: saved?.name ?? '' });
    }
  },

  selectDate: (date) => {
    set({ date, hour: null, express: false });
    get().clearError('date');
  },

  toggleExpress: () => {
    const express = !get().express;
    set({ express, hour: null, date: express ? isoDate(new Date()) : get().date });
    get().clearError('date');
    get().clearError('time');
  },

  applyCoupon: () => {
    const sub = bookingTotals(get().itemIds, { express: false, coupon: null }).subtotal;
    const res = validateCoupon(get().couponInput, sub);
    if (res.ok) {
      set({ coupon: res.code, couponInput: res.code });
      get().clearError('coupon');
      return { ok: true, message: res.code === 'WATEEN15' ? 'تم تطبيق خصم 15%' : 'تم تطبيق خصم 50 ر.س' };
    }
    set({ errors: { ...get().errors, coupon: res.error } });
    return { ok: false, message: res.error };
  },

  removeCoupon: () => set({ coupon: null, couponInput: '' }),

  revalidateCoupon: () => {
    const { coupon, itemIds } = get();
    if (coupon === 'FIRST50' && bookingTotals(itemIds, { express: false, coupon: null }).subtotal < 200) set({ coupon: null });
  },

  clearError: (key) => {
    if (!get().errors[key]) return;
    const { [key]: _removed, ...rest } = get().errors;
    set({ errors: rest });
  },

  validateStep: (step = get().step) => {
    const s = get();
    let e: FieldErrors = {};
    if (step === 1 && !s.itemIds.length) e.items = 'اختر خدمة واحدة على الأقل للمتابعة';
    if (step === 2) e = validateLocation(s);
    if (step === 3) e = validateSchedule(s);
    if (step === 4) e = validatePatient(s, s.itemIds);
    if (step === 5 && !s.terms) e.terms = 'يلزم الموافقة على الشروط والأحكام';
    set({ errors: e });
    return !hasErrors(e);
  },

  next: () => {
    const s = get();
    if (!s.validateStep()) return false;
    if (s.step === 3 && s.express) set({ date: isoDate(new Date()) });
    if (s.step < 5) set({ step: (s.step + 1) as BookingStep, errors: {} });
    return true;
  },

  back: () => {
    const s = get();
    if (s.step > 1) set({ step: (s.step - 1) as BookingStep, errors: {} });
  },

  goTo: (step) => set({ step, errors: {} }),

  submit: async () => {
    const s = get();
    if (s.submitting) return null;
    // تحقق نهائي من جميع الخطوات
    for (const st of [1, 2, 3, 4, 5] as BookingStep[]) {
      if (!get().validateStep(st)) {
        set({ step: st });
        return null;
      }
    }
    set({ submitting: true });
    await new Promise((r) => setTimeout(r, 1300)); // محاكاة بوابة الدفع

    const t = bookingTotals(s.itemIds, { express: s.express, coupon: s.coupon });
    const date = s.express ? isoDate(new Date()) : s.date;
    const record: BookingRecord = {
      id: generateReference(),
      itemIds: [...s.itemIds],
      itemNames: t.items.map((i) => i.name),
      date,
      hour: s.express ? null : s.hour,
      timeLabel: timeLabelOf(s),
      express: s.express,
      city: s.city,
      district: s.district,
      street: s.street + (s.building ? `، ${s.building}` : ''),
      patientName: s.name.trim(),
      phone: s.phone,
      payment: s.payment,
      paymentLabel: PAYMENT_METHODS.find((p) => p.id === s.payment)?.paidLabel ?? '',
      coupon: s.coupon,
      subtotal: t.subtotal,
      collectionFee: t.collectionFee,
      expressFee: t.expressFee,
      discount: t.discount,
      vat: t.vat,
      total: t.total,
      fastingHours: maxFastingHours(s.itemIds),
      createdAt: new Date().toISOString(),
    };

    const history = useHistoryStore.getState();
    history.addBooking(record);
    history.savePatient({ name: record.patientName, phone: s.phone, city: s.city, district: s.district });

    // إزالة التحاليل المحجوزة من حاسبة المختبر
    const cart = useCartStore.getState();
    if (s.itemIds.every((id) => cart.ids.includes(id))) cart.removeMany(s.itemIds);

    set({ submitting: false, confirmed: record });
    return record;
  },

  reset: () => set({ ...emptyDraft(), errors: {}, submitting: false }),
}));

/** الملخص المالي الحي للحجز الحالي */
export function useBookingTotals() {
  const { itemIds, express, coupon } = useBookingStore(
    useShallow((s) => ({ itemIds: s.itemIds, express: s.express, coupon: s.coupon })),
  );
  return useMemo(() => bookingTotals(itemIds, { express, coupon }), [itemIds, express, coupon]);
}

export const describeSchedule = (s: Pick<BookingDraft, 'express' | 'hour' | 'date'>) =>
  s.express ? `اليوم · ${timeLabelOf(s)}` : s.date ? `${prettyDate(s.date)} · ${timeLabelOf(s)}` : '';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createJSONStorage } from 'zustand/middleware';

/** تخزين محلي مشترك لجميع المتاجر المحفوظة. */
export const persistStorage = createJSONStorage(() => AsyncStorage);

export const STORAGE_KEYS = {
  cart: 'wateen.cart.v1',
  history: 'wateen.history.v1',
} as const;

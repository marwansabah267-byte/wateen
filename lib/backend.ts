import { Platform } from 'react-native';
import { resolveApiBase } from '@/utils/apiBase';

export { PRODUCTION_API_URL } from '@/utils/apiBase';

const configured = process.env.EXPO_PUBLIC_API_URL?.replace(/\/+$/, '');

export const apiBase: string | null = resolveApiBase(configured, Platform.OS, typeof __DEV__ !== 'undefined' && __DEV__);

export const backendEnabled = apiBase !== null;

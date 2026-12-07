import { Platform } from 'react-native';
import { createEventInCalendarAsync, requestCalendarPermissionsAsync } from 'expo-calendar/legacy';
import { PRICING } from '@/data/wateenData';
import type { BookingRecord } from '@/store/historyStore';
import { parseIsoDate } from './format';

/** بداية ونهاية موعد الحجز (العاجل: من الآن + 90 دقيقة) */
export function bookingWindow(b: Pick<BookingRecord, 'date' | 'hour' | 'express' | 'createdAt'>): { start: Date; end: Date } {
  if (b.express || b.hour === null) {
    const start = new Date(b.createdAt);
    return { start, end: new Date(start.getTime() + 90 * 60_000) };
  }
  const d = parseIsoDate(b.date);
  const start = new Date(d.getFullYear(), d.getMonth(), d.getDate(), b.hour);
  return { start, end: new Date(start.getTime() + 60 * 60_000) };
}

const icsDate = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const icsEscape = (s: string) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');

function eventDetails(b: BookingRecord) {
  const { start, end } = bookingWindow(b);
  const notes = [
    `رقم الحجز: ${b.id}`,
    `الخدمات: ${b.itemNames.join('، ')}`,
    b.fastingHours ? `تنبيه: يلزم الصيام ${b.fastingHours} ساعات قبل الموعد` : '',
    `الإلغاء مجاني حتى ${PRICING.CANCEL_FREE_HOURS} ساعات قبل الموعد`,
  ]
    .filter(Boolean)
    .join('\n');
  return {
    title: `زيارة وتين المنزلية · ${b.id}`,
    start,
    end,
    notes,
    location: `${b.city}، ${b.district}، ${b.street}`,
  };
}

/**
 * يضيف الموعد إلى تقويم الجهاز عبر نافذة النظام (لا تحتاج صلاحية الوصول الكامل للتقويم).
 * على الويب: ينزّل ملف ‎.ics‎.
 */
export async function addBookingToCalendar(b: BookingRecord): Promise<'saved' | 'canceled' | 'downloaded'> {
  const e = eventDetails(b);
  if (Platform.OS === 'web') {
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Wateen//Home Care//AR',
      'BEGIN:VEVENT',
      `UID:${b.id}@wateen.health`,
      `DTSTAMP:${icsDate(new Date())}`,
      `DTSTART:${icsDate(e.start)}`,
      `DTEND:${icsDate(e.end)}`,
      `SUMMARY:${icsEscape(e.title)}`,
      `DESCRIPTION:${icsEscape(e.notes)}`,
      `LOCATION:${icsEscape(e.location)}`,
      'BEGIN:VALARM',
      'TRIGGER:-PT2H',
      'ACTION:DISPLAY',
      'DESCRIPTION:تذكير بموعد وتين',
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    const a = document.createElement('a');
    a.href = `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`;
    a.download = `${b.id}.ics`;
    a.click();
    return 'downloaded';
  }
  // iOS 17+ ونافذة أندرويد لا تحتاجان صلاحية. iOS 16 يطلب صلاحية التقويم قبل فتح النافذة.
  if (Platform.OS === 'ios' && parseInt(String(Platform.Version), 10) < 17) {
    const { granted } = await requestCalendarPermissionsAsync();
    if (!granted) return 'canceled';
  }
  const res = await createEventInCalendarAsync({
    title: e.title,
    startDate: e.start,
    endDate: e.end,
    notes: e.notes,
    location: e.location,
    alarms: [{ relativeOffset: -120 }],
  });
  return res.action === 'saved' ? 'saved' : 'canceled';
}

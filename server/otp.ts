// رموز التحقق من رقم الهاتف عبر واتساب (WhatsApp Business Cloud API).
// بدون إعداد حساب واتساب يعمل الطلب دون تحقق، ويُعلَّم الرقم «غير موثّق» في لوحة الإدارة.

export interface WhatsAppConfig {
  token: string;
  phoneNumberId: string;
  template: string;
  language: string;
  /** قوالب المصادقة في واتساب تتضمن زر «نسخ الرمز» يحتاج الرمز نفسه كمعامل */
  withButton: boolean;
  apiVersion: string;
}

export function whatsappConfig(env: (n: string) => string | undefined): WhatsAppConfig | null {
  const token = env('WHATSAPP_TOKEN');
  const phoneNumberId = env('WHATSAPP_PHONE_NUMBER_ID');
  const template = env('WHATSAPP_OTP_TEMPLATE');
  if (!token || !phoneNumberId || !template) return null;
  return {
    token,
    phoneNumberId,
    template,
    language: env('WHATSAPP_OTP_LANG') || 'ar',
    withButton: env('WHATSAPP_OTP_BUTTON') !== '0',
    apiVersion: env('WHATSAPP_API_VERSION') || 'v21.0',
  };
}

export const OTP_TTL_MS = 10 * 60_000;
export const OTP_MAX_ATTEMPTS = 5;
/** حد الإرسال لكل رقم: 3 رسائل كل 15 دقيقة */
export const OTP_WINDOW_MS = 15 * 60_000;
export const OTP_MAX_SENDS = 3;

/** رمز من 6 أرقام بمولّد عشوائي آمن */
export function newCode(): string {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return String(buf[0] % 1_000_000).padStart(6, '0');
}

export type Sender = (cfg: WhatsAppConfig, phone: string, code: string) => Promise<void>;

/** يرسل الرمز بقالب مصادقة معتمد من Meta */
export const sendWhatsAppCode: Sender = async (cfg, phone, code) => {
  const components: object[] = [{ type: 'body', parameters: [{ type: 'text', text: code }] }];
  if (cfg.withButton) components.push({ type: 'button', sub_type: 'url', index: '0', parameters: [{ type: 'text', text: code }] });
  const res = await fetch(`https://graph.facebook.com/${cfg.apiVersion}/${cfg.phoneNumberId}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${cfg.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: phone,
      type: 'template',
      template: { name: cfg.template, language: { code: cfg.language }, components },
    }),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`whatsapp ${res.status} ${detail.slice(0, 300)}`);
  }
};

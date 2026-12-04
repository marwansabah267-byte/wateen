// أنواع مبسطة لـ Deno حتى يتحقق tsc من الدوال محلياً (npm run typecheck:functions). لا تُنشر.
declare namespace Deno {
  const env: { get(key: string): string | undefined };
  function serve(handler: (req: Request) => Response | Promise<Response>): void;
}

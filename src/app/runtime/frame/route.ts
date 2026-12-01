const FRAME = '<!doctype html><html lang="vi"><meta charset="utf-8"><title>Bộ chạy bài tập</title>' +
  '<script src="/runtime-assets/frame.js" crossorigin="anonymous" defer></script></html>';

export function GET(request: Request) {
  const url = new URL(request.url);
  const host = request.headers.get('host');
  if (host && /^[a-z0-9.:[\]-]+$/i.test(host)) url.host = host;
  const { origin } = url;
  const assets = `${origin}/runtime-assets/`;
  return new Response(FRAME, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Security-Policy': [
        "default-src 'none'", 'sandbox allow-scripts', "frame-ancestors 'self'",
        `script-src ${assets} blob: 'wasm-unsafe-eval'`, `connect-src ${assets}`,
        'worker-src blob:', "base-uri 'none'", "form-action 'none'",
      ].join('; '),
      'Referrer-Policy': 'no-referrer',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

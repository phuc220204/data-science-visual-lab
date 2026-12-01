const assets = new URL('/runtime-assets/', location.href);
const parentOrigin = new URL(location.href).origin;

addEventListener('message', async function connect(event) {
  if (event.source !== parent || event.origin !== parentOrigin || event.data?.type !== 'ds100-runtime' ||
      !event.ports[0] || !event.data.request || typeof event.data.request.id !== 'string') return;
  removeEventListener('message', connect);
  const port = event.ports[0];
  const request = event.data.request;
  function error(message) { port.postMessage({ id: request.id, status: 'error', message }); }

  try {
    const script = await fetch(new URL('worker.js', assets), { credentials: 'omit' });
    if (!script.ok) throw new Error('Không tải được bộ chạy bài tập.');
    const blob = URL.createObjectURL(new Blob([await script.text()], { type: 'text/javascript' }));
    const worker = new Worker(blob);
    worker.onmessage = ({ data }) => {
      URL.revokeObjectURL(blob);
      port.postMessage(data);
      if (data?.status !== 'ready') worker.terminate();
    };
    worker.onerror = event => {
      URL.revokeObjectURL(blob);
      error(event.message || 'Bộ chạy bài tập gặp lỗi. Hãy thử lại.');
    };
    worker.postMessage({ assets: assets.href, request });
  } catch {
    error('Không khởi động được bộ chạy bài tập. Hãy thử lại.');
  }
});

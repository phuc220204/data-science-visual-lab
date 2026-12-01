import { RuntimeRequestSchema, RuntimeResponseSchema, type CodeCase, type RuntimeSuccess } from '@/domain/code-lab';

export async function runCode(lab: CodeCase, source: string, all: boolean, signal: AbortSignal,
  onReady?: () => void, id: string = crypto.randomUUID(),
): Promise<RuntimeSuccess> {
  const request = RuntimeRequestSchema.parse({ id, lab, source, all });
  if (signal.aborted) throw new Error('Đã dừng lần chạy.');
  return new Promise((resolve, reject) => {
    const frame = document.createElement('iframe');
    frame.src = '/runtime/frame';
    frame.sandbox.add('allow-scripts');
    frame.hidden = true;
    frame.title = 'Runtime Python và SQLite';
    frame.referrerPolicy = 'no-referrer';
    const channel = new MessageChannel();
    let timer: ReturnType<typeof setTimeout>;
    let ready = false;

    function cleanup() {
      clearTimeout(timer);
      signal.removeEventListener('abort', cancel);
      channel.port1.close();
      frame.remove();
    }
    function fail(message: string) {
      cleanup();
      reject(new Error(message));
    }
    function cancel() { fail('Đã dừng lần chạy.'); }
    const heavy = lab.language === 'python' && ['sklearn', 'scipy', 'statsmodels'].includes(lab.packages);
    const loadSeconds = heavy ? 60 : 30;
    const runSeconds = heavy ? 25 : 5;
    timer = setTimeout(() => fail(`Bộ chạy tải quá ${loadSeconds} giây. Hãy thử lại.`), loadSeconds * 1000);
    channel.port1.onmessage = ({ data }) => {
      const result = RuntimeResponseSchema.safeParse(data);
      if (!result.success || result.data.id !== request.id) return;
      if (result.data.status === 'ready') {
        if (ready) return;
        ready = true;
        clearTimeout(timer);
        timer = setTimeout(() => fail(`Chạy mã quá ${runSeconds} giây. Hãy kiểm tra vòng lặp hoặc thử lại.`), runSeconds * 1000);
        onReady?.();
      } else if (result.data.status === 'error') fail(result.data.message);
      else if (ready) {
        cleanup();
        resolve(result.data);
      }
    };
    frame.addEventListener('load', () => frame.contentWindow?.postMessage({
      type: 'ds100-runtime', request,
    }, '*', [channel.port2]), { once: true });
    signal.addEventListener('abort', cancel, { once: true });
    document.body.append(frame);
  });
}

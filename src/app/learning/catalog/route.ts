import { lessonRegistry } from '@/data/lessons/registry';

export function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const ids = params.getAll('id');
  if (ids.length > 100 || ids.some(id => !/^topic\.(?:0[1-9]|[1-9][0-9]|100)$/.test(id))) {
    return Response.json({ error: 'invalid lesson ids' }, { status: 400 });
  }
  const dev = process.env.NODE_ENV === 'development';
  const lessons = [...new Set(ids)].flatMap(id => {
    const bundle = lessonRegistry.byId.get(id);
    return bundle && (dev || bundle.lesson.status === 'published') ? [bundle] : [];
  });
  const approvals = lessons.flatMap(bundle => {
    const record = lessonRegistry.publicationRecords.get(bundle.lesson.id);
    return record ? [record] : [];
  });
  return Response.json({ lessons, approvals }, {
    headers: { 'Cache-Control': 'no-store' },
  });
}

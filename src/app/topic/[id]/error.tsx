'use client';

import Link from 'next/link';
import copy from '@/data/lesson-ui.vi.json';

export default function TopicError({ retry }: { retry: () => void }) {
  return <section className="card lesson-task lesson-metadata">
    <h1 role="alert">{copy.error.title}</h1>
    <button type="button" className="button primary" onClick={retry}>{copy.error.retry}</button>
    <Link href="/">{copy.route.back}</Link>
  </section>;
}

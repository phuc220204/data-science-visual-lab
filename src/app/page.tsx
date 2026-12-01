import { curriculumRepository } from '@/repositories/curriculum-repository';
import { statisticsPreview } from '@/domain/preview';
import { RoadmapDashboard } from '@/components/roadmap-dashboard';

export default async function HomePage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const [topics, blocks, params] = await Promise.all([curriculumRepository.listTopics(), curriculumRepository.getBlocks(), searchParams]);
  const query = typeof params.q === 'string' ? params.q.slice(0, 200) : '';
  const preview = process.env.NODE_ENV === 'development';
  return <RoadmapDashboard preview={preview} key={query} topics={topics} blocks={blocks} initialQuery={query} previewHref={`/topics/${String(statisticsPreview.topicId).padStart(2, '0')}/preview`} />;
}

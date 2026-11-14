import { notFound } from 'next/navigation';
import { curriculumRepository } from '@/repositories/curriculum-repository';
import { statisticsPreview } from '@/domain/preview';
import { StatisticsArena } from '@/components/statistics-arena';

export default async function PreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const topic = await curriculumRepository.getTopic(id);
  if (!topic || topic.id !== statisticsPreview.topicId) notFound();
  const summary = (await curriculumRepository.listTopics()).find(item => item.id === topic.id);
  if (!summary) notFound();
  return <StatisticsArena topic={summary} config={statisticsPreview} />;
}

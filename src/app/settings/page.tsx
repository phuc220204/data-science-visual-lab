import { ProgressSettings } from '@/components/progress-settings';

import { curriculumRepository } from '@/repositories/curriculum-repository';

export default async function SettingsPage() {
  const [blocks, topics] = await Promise.all([curriculumRepository.getBlocks(), curriculumRepository.listTopics()]);
  return <ProgressSettings blocks={blocks.map(block => ({ id: block.id, title: block.title,
    topicIds: topics.filter(topic => topic.blockId === block.id).map(topic => topic.id),
  }))} />;
}

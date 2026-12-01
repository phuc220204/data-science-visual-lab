import { curriculumRepository } from '@/repositories/curriculum-repository';
import { lessonRegistry } from '@/data/lessons/registry';
import { ReviewWorkspace } from '@/components/review-workspace';

export default async function ReviewPage({ searchParams }: { searchParams: Promise<{ review?: string }> }) {
  const showPreview = process.env.NODE_ENV === 'development';
  const preview = showPreview && (await searchParams).review === '1';
  const topics = await curriculumRepository.listTopics();
  const lessons = [...lessonRegistry.byTopic.values()].filter(bundle =>
    preview ? bundle.lesson.status === 'review' : bundle.lesson.status === 'published');
  return <ReviewWorkspace preview={preview} showPreview={showPreview} topics={topics} lessons={lessons.map(bundle => ({
    topicId: bundle.lesson.topicId, revision: bundle.lesson.revision,
    lessonId: bundle.lesson.id, challenges: bundle.lesson.challenges.map(challenge => ({
      id: challenge.id, title: challenge.prompt,
      variants: bundle.variantSets.find(set => set.id === challenge.variantSetId)?.variants.map(variant => ({
        id: variant.id, feedback: Object.fromEntries([
          ...variant.fields.map(field => [field.id, field.feedback]),
          ...(variant.exercise ? [['lab-artifact', variant.exercise.feedback]] : []),
        ]),
      })) ?? [],
    })),
  }))} />;
}

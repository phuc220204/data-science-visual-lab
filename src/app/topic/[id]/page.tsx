import Link from 'next/link';
import { notFound } from 'next/navigation';
import { LessonArena } from '@/components/lesson-arena';
import { lessonRegistry } from '@/data/lessons/registry';
import { PillarSchema } from '@/domain/curriculum/schema';
import { curriculumRepository } from '@/repositories/curriculum-repository';
import copy from '@/data/lesson-ui.vi.json';

type Search = { review?: string | string[]; pillar?: string | string[]; challenge?: string | string[]; variant?: string | string[] };

export default async function TopicPage({ params, searchParams }: {
  params: Promise<{ id: string }>; searchParams: Promise<Search>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const topic = await curriculumRepository.getTopic(id);
  if (!topic) notFound();

  const preview = process.env.NODE_ENV === 'development' && query.review === '1' &&
    (topic.content.status === 'review' || topic.content.status === 'draft');
  if (preview || topic.content.status === 'published') {
    const bundle = await curriculumRepository.getLessonBundle(topic.id);
    if (!bundle) notFound();
    const pillar = PillarSchema.safeParse(query.pillar);
    const initialChallenge = bundle.lesson.challenges.find(challenge =>
      challenge.id === query.challenge && (!pillar.success || challenge.pillar === pillar.data));
    const initialVariant = initialChallenge && bundle.variantSets.find(set => set.id === initialChallenge.variantSetId)
      ?.variants.find(variant => variant.id === query.variant);
    const prerequisites = (await Promise.all(topic.prerequisites.filter(item => item.reviewed && item.kind === 'required')
      .map(async item => {
        const required = await curriculumRepository.getTopic(item.topicId);
        return required && { id: required.id, code: required.code, title: required.title, reason: item.reason };
      }))).filter(item => item !== null);
    return <LessonArena key={`${bundle.lesson.id}:${JSON.stringify(query)}`} bundle={bundle} meta={topic.content}
      record={lessonRegistry.publicationRecords.get(bundle.lesson.id)} preview={preview}
      initialTab={pillar.success ? pillar.data : initialChallenge?.pillar} initialChallenge={initialChallenge?.id} initialVariant={initialVariant?.id} prerequisites={prerequisites} topicCode={topic.code} priority={topic.priority} />;
  }

  const status = topic.content.status === 'review' ? copy.route.review :
    topic.content.status === 'draft' ? copy.route.draft : copy.route.planned;
  return <section className="card lesson-task lesson-metadata">
    <Link href="/" className="back-link">{copy.route.back}</Link>
    <span className="tag amber">{topic.priority}</span>
    <h1>{topic.code}. {topic.title}</h1>
    <p className="lesson-review-note">{status}</p>
    <h2>{copy.assessment.objectives}</h2>
    <ul>{topic.sections.objective.map(text => <li key={text}>{text}</li>)}</ul>
    <p className="lesson-muted">{copy.assessment.source}</p>
    {process.env.NODE_ENV === 'development' && topic.content.lessonRef && <Link className="button tint" href={`/topic/${topic.code}?review=1`}>{copy.route.openReview}</Link>}
  </section>;
}

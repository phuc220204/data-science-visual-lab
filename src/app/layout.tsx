import type { Metadata } from 'next';
import { Be_Vietnam_Pro } from 'next/font/google';
import './globals.css';
import './lesson.css';
import { LabShell } from '@/components/lab-shell';
import { ProgressBootstrap } from '@/components/progress-bootstrap';
import { curriculumRepository } from '@/repositories/curriculum-repository';
import { statisticsPreview } from '@/domain/preview';
import copy from '@/data/lab-ui.vi.json';
import originalCopy from '@/data/ui-copy.vi.json';

const beVietnam = Be_Vietnam_Pro({ weight: ['400', '500', '600', '700'], subsets: ['latin', 'vietnamese'], display: 'swap', variable: '--font-be-vietnam' });
export const metadata: Metadata = {
  title: `${copy.brand} ${copy.brandSub} — ${copy.nav.roadmap}`,
  description: copy.tagline,
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { curriculumVersion, sourceSha256 } = await curriculumRepository.getMetadata();
  return <html lang="vi" className={beVietnam.variable} data-scroll-behavior="smooth"><body><ProgressBootstrap curriculumVersion={curriculumVersion} sourceSha256={sourceSha256} /><a href="#main-content" className="skip-to-content">{originalCopy.app.skipToContent}</a><LabShell previewHref={`/topics/${String(statisticsPreview.topicId).padStart(2, '0')}/preview`}>{children}</LabShell></body></html>;
}

import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { ALL_MASTER_DOMAINS, getDomainBySlug } from '@/lib/domains-index';

type DomainParams = Promise<{ slug: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return ALL_MASTER_DOMAINS.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: DomainParams }): Promise<Metadata> {
  const { slug } = await params;
  const domain = getDomainBySlug(slug);
  if (!domain) notFound();
  const title = `${domain.shortTitle} 취향 찾기 | Room Rubato`;
  const description = '두 가지 예시를 비교하며 내 선택을 살펴보세요. 로그인 없이 시작할 수 있어요.';
  const url = `https://room-rubato.vercel.app/domain/${domain.slug}`;
  return {
    title, description, alternates: { canonical: url },
    openGraph: {
      title, description, url, type: 'website', locale: 'ko_KR', siteName: 'Room Rubato',
      images: [{ url: '/artwork/room-sketch-display.jpg', width: 1376, height: 768, alt: '물건 열두 가지가 놓인 루바토의 방 그림' }],
    },
  };
}

export default function DomainLayout({ children }: { children: ReactNode }) {
  return children;
}

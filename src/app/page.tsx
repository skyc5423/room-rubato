import type { Metadata } from 'next';
import HomePage from './HomePage';

const title = 'Room Rubato | 일상 감각을 관찰하는 작은 방';
const description = '옷감의 짜임을 비교하고, 그림 속 두 선의 길이를 살펴보세요. 가입 없이 하나부터 시작할 수 있어요.';
const image = {
  url: '/artwork/room-sketch-display.jpg',
  width: 1376,
  height: 768,
  alt: '액자와 턴테이블, 여러 물건이 놓인 루바토의 방 그림',
};

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/', types: { 'application/rss+xml': '/observations.xml' } },
  openGraph: {
    type: 'website', locale: 'ko_KR', siteName: 'Room Rubato',
    title, description, url: '/', images: [image],
  },
  twitter: { card: 'summary_large_image', title, description, images: [image] },
};

export default function Page() {
  return <HomePage />;
}

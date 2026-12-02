import type { Metadata } from 'next';
import type { ReactNode } from 'react';

const url = 'https://room-rubato.vercel.app/daily';
const title = '오늘의 질문 | Room Rubato';
const description = '상황을 읽고 두 가지 중 하나를 골라 보세요. 다른 관점을 읽은 뒤에도 같은 쪽을 고르는지 살펴봐요. 로그인 없이 시작할 수 있어요.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: {
    title, description, url, type: 'website', locale: 'ko_KR', siteName: 'Room Rubato',
    images: [{ url: '/artwork/room-sketch-display.jpg', width: 1376, height: 768, alt: '루바토의 방 그림' }],
  },
};

export default function DailyLayout({ children }: { children: ReactNode }) {
  return children;
}

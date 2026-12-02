import type { Metadata } from 'next';
import type { ReactNode } from 'react';

const title = '오늘의 질문 | Room Rubato';
const description = '두 가지 중 마음이 가는 쪽을 골라 보세요. 한국시간 자정마다 질문이 바뀌어요. 로그인 없이 시작할 수 있어요.';
const url = 'https://room-rubato.vercel.app/daily';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: { title, description, url, type: 'website', locale: 'ko_KR', siteName: 'Room Rubato',
    images: [{ url: '/artwork/room-sketch-display.jpg', width: 1376, height: 768, alt: '물건 열두 가지가 놓인 루바토의 방 그림' }] },
};

export default function DailyLayout({ children }: { children: ReactNode }) {
  return children;
}

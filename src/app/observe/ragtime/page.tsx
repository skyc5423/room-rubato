import type { Metadata } from 'next';
import Link from 'next/link';
import { CopyActivityLink } from '@/components/CopyActivityLink';
import { RhythmListening } from '@/components/RhythmListening';

const url = 'https://room-rubato.vercel.app/observe/ragtime';
const title = '발은 같은 박자, 소리는 다른 자리 | Room Rubato';
const description = '같은 속도의 리듬 두 개를 들어 보세요. 소리가 박 위에 오는 때와 박 사이에 오는 때를 구분해 봅니다.';
const score = 'https://www.loc.gov/item/2023864185/';
const recording = 'https://www.marineband.marines.mil/Audio-Resources/Marine-Band-Albums/The-Bicentennial-Collection/The-Bicentennial-Collection-Disc-1/';
export const metadata: Metadata = {
  title, description, alternates: { canonical: url },
  openGraph: {
    title, description, url, type: 'article', locale: 'ko_KR', siteName: 'Room Rubato',
    images: [{
      url: '/artworks/ragtime-share.jpg',
      width: 1200,
      height: 630,
      alt: '같은 네 박 위에서 A의 점 네 개는 박과 겹치고, B의 점 네 개 중 세 개는 박 사이에 놓인 도식',
    }],
  },
};

export default function RagtimeObservation() {
  return <article className="mx-auto max-w-3xl px-5 pb-16 pt-6 text-[#010D6E] sm:px-8 sm:pt-32">
    <p className="text-xs font-semibold text-[#0042AF]">음악 관찰 · 리듬 두 가지 · 저장 없음</p>
    <h1 className="mt-1 font-editorial text-3xl leading-tight sm:text-5xl">발은 같은 박자, 소리는 다른 자리</h1>
    <p className="mt-3 text-sm leading-6 sm:text-base">발로 일정하게 박을 짚어 보세요. 높은 소리가 발과 동시에 나는지, 발을 한 번 짚고 다음에 짚기 전에 나는지 들어 보세요.</p>
    <RhythmListening />
    <section aria-labelledby="ragtime-source-title" className="mt-6 border-t border-[#0042AF]/25 pt-4">
      <h2 id="ragtime-source-title" className="text-xl font-semibold">조플린의 곡에서도 찾아보기</h2>
      <p className="mt-2 text-sm leading-6">스콧 조플린의 《Maple Leaf Rag》에서도 먼저 일정한 박을 따라가 보세요. 선율이 그 박과 엇갈리는 순간이 들리나요? 위에 있는 짧은 소리는 곡에서 잘라낸 것이 아니라 차이를 듣기 위해 만든 예시예요.</p>
      <div className="mt-2 flex flex-wrap gap-x-4">
        <a href={recording} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4 focus-visible:outline focus-visible:outline-2">1906년 연주: 25번 트랙 ↗<span className="sr-only"> 새 탭</span></a>
        <a href={score} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4 focus-visible:outline focus-visible:outline-2">미국 의회도서관 악보 ↗<span className="sr-only"> 새 탭</span></a>
      </div>
      <p className="mt-1 text-xs leading-5">연주 링크는 미국 해병대 군악대의 공식 음원 목록을 열어요. 이 페이지에서는 저절로 재생되지 않아요.</p>
    </section>
    <div data-requires-js className="mt-6 flex flex-wrap items-start gap-3">
      <Link href="/notes?lesson=syncopation" className="inline-flex min-h-11 items-center rounded-xl bg-[#0042AF] px-4 text-sm font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">내가 고른 리듬 기록하기 →</Link>
    </div>
    <div className="mt-4"><CopyActivityLink target={{edition:'ragtime'}} /></div>
    <Link href="/explore" className="mt-4 inline-flex min-h-11 items-center text-sm underline underline-offset-4 focus-visible:outline focus-visible:outline-2">다른 콘텐츠 둘러보기</Link>
  </article>;
}

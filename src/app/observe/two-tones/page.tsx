import type { Metadata } from 'next';
import Link from 'next/link';
import { CopyActivityLink } from '@/components/CopyActivityLink';
import { StreamListening } from '@/components/StreamListening';

const canonical = 'https://room-rubato.vercel.app/observe/two-tones';
const title = '두 음이 한 줄로 들릴까요? | Room Rubato';
const description = '소리가 나오는 박은 그대로 두고, 가운데 음만 낮춰 들어 보세요. 두 소리를 따로 따라갈 수 있나요?';
export const metadata: Metadata = {
  title, description, alternates: { canonical },
  openGraph: { title, description, url: canonical, type: 'article', locale: 'ko_KR', siteName: 'Room Rubato',
    images: [{ url: '/artwork/room-sketch-display.jpg', width: 1376, height: 768, alt: '루바토의 방 그림' }] },
};

const quiet = 'inline-flex min-h-11 items-center text-sm underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4';

export default function TwoTonesPage() {
  return <article className="mx-auto max-w-3xl px-5 pb-16 pt-6 text-[#010D6E] sm:px-8 sm:pt-28">
    <Link href="/explore" className={quiet}>← 콘텐츠 둘러보기</Link>
    <p className="mt-3 text-xs font-semibold text-[#0042AF]">소리 두 가지 · 기록 없음</p>
    <h1 className="mt-2 font-editorial text-3xl leading-tight sm:text-5xl">두 음이 한 줄로 들릴까요?</h1>
    <p className="mt-3 max-w-xl text-sm leading-6">처음엔 세 음과 쉼이 한 덩어리로 들릴 수 있어요. 몇 번 반복될 때도 그렇게 들리나요?</p>
    <StreamListening />
    <details className="border-b border-[#0042AF]/20 text-sm leading-6">
      <summary className="min-h-11 cursor-pointer py-3 underline underline-offset-4 focus-visible:outline focus-visible:outline-offset-2">무엇이 달라졌나요?</summary>
      <div className="space-y-3 pb-4">
        <p>가운데 음이 더 낮은 B에서는 높은 음과 낮은 음을 두 줄처럼 따로 따라가기 쉬울 수 있어요. 처음과 나중이 같게 들리거나, 두 버전이 크게 다르지 않게 들려도 틀린 답이 아니에요.</p>
        <p>반복되는 음을 귀가 한 흐름으로 묶는지에 관한 연구를 참고해 만든 소리예요. 연구에서 사용한 음원을 옮기지 않았고, 청력이나 음악 감각을 검사하지 않아요.</p>
        <ul>
          <li><a className={quiet} href="https://themusiclab.github.io/bregman-archive/asaoutline.htm" target="_blank" rel="noopener noreferrer">앨버트 브레그먼 · 소리의 흐름을 나누어 듣기 ↗<span className="sr-only"> 새 탭</span></a></li>
          <li><a className={quiet} href="https://pmc.ncbi.nlm.nih.gov/articles/PMC2975891/" target="_blank" rel="noopener noreferrer">소리의 묶임을 살펴본 연구 ↗<span className="sr-only"> 새 탭</span></a></li>
        </ul>
      </div>
    </details>
    <section aria-labelledby="two-tones-next" className="mt-5">
      <h2 id="two-tones-next" className="text-lg font-semibold">이번엔 음이 나오는 자리만 바꾼다면?</h2>
      <Link className={quiet} href="/observe/ragtime">같은 박, 다른 리듬 듣기 →</Link>
    </section>
    <div className="mt-5"><CopyActivityLink target={{edition:'two-tones'}}/></div>
  </article>;
}

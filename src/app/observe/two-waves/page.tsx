import type { Metadata } from 'next';
import Link from 'next/link';
import { StaticContrastFallback } from '@/components/StaticContrastFallback';
import {WaveArtworkImage} from '@/components/WaveArtworkImage';
import {CopyActivityLink} from '@/components/CopyActivityLink';

const url = 'https://room-rubato.vercel.app/observe/two-waves';
const title = '같은 파도, 다른 인상 | Room Rubato';
const description = '호쿠사이의 같은 도안으로 찍은 두 인쇄본을 나란히 보고, 후지산 위 하늘과 포말의 경계를 비교해 보세요.';
export const metadata: Metadata = {
  title, description, alternates: { canonical: url },
  openGraph: { title, description, url, type: 'article', locale: 'ko_KR', siteName: 'Room Rubato', images: [{url: '/artworks/met-45434.jpg', width: 600, height: 403, alt: '호쿠사이의 가나가와 해변의 높은 파도 아래'}] },
};
const impressions = [
  { id: '45434', width: 600, height: 403, alt: '산 위 하늘의 밝은 부분과 파도 안쪽 진한 파랑이 강하게 대비되는 A판', credit: 'H. O. Havemeyer Collection, Bequest of Mrs. H. O. Havemeyer, 1929' },
  { id: '36491', width: 600, height: 414, alt: '종이 가장자리가 보이고 산 위 하늘의 중간색 면이 넓게 이어지는 B판', credit: 'Rogers Fund, 1914 · JP10' },
] as const;
const quietLink = 'inline-flex min-h-11 items-center underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4';

export default function TwoWaves() {
  return <article className="mx-auto max-w-4xl px-5 pb-16 pt-6 text-[#010D6E] sm:px-8 sm:pt-32">
    <p className="text-xs font-semibold text-[#0042AF]">관찰 02 · 그림 두 장 · 저장 없음</p>
    <h1 className="mt-1 font-editorial text-3xl leading-tight sm:text-5xl">같은 파도, 다른 인상</h1>
    <p className="mt-3 text-sm leading-6 sm:text-base">두 판에서 후지산부터 찾아보세요. 산을 둘러싼 하늘은 어느 쪽이 더 밝게 보이나요?</p>
    <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-6">
      {impressions.map((work, index) => <figure key={work.id} className="min-w-0">
        <WaveArtworkImage src={`/artworks/met-${work.id}.jpg`} width={work.width} height={work.height} alt={work.alt} sourceUrl={`https://www.metmuseum.org/art/collection/search/${work.id}`} />
        <figcaption className="mt-1 text-sm font-semibold">{index===0?'A판':'B판'}</figcaption>
        <a href={`/artworks/met-${work.id}.jpg`} className={`${quietLink} text-xs sm:text-sm`}>그림 크게 보기<span className="sr-only">: {index===0?'A판':'B판'}</span></a>
      </figure>)}
    </div>
    <details className="mt-4 border-y border-[#0042AF]/20">
      <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold">다른 곳도 한 번 보기</summary>
      <p className="pb-4 text-sm leading-6">이번엔 파도 끝의 하얀 포말을 따라가 보세요. 포말이 밝은 하늘에 묻히는 부분과 진한 파랑 위에서 도드라지는 부분을 한 군데씩 찾아보세요.</p>
    </details>
    <section data-requires-js className="mt-6 max-w-2xl" aria-labelledby="next-wave-activity">
      <h2 id="next-wave-activity" className="text-xl font-semibold">배경만 바꿔 본다면?</h2>
      <p className="mt-2 text-sm leading-6">여기서는 답을 저장하지 않아요. 같은 색을 두 배경에 놓은 도식으로 옮겨, 어디에 눈이 먼저 가는지 직접 확인할 수 있어요.</p>
      <Link href="/notes?lesson=contrast" className="mt-3 inline-flex min-h-11 items-center rounded-xl bg-[#0042AF] px-4 text-sm font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">배경색 바꿔 보기 →</Link>
    </section>
    <StaticContrastFallback />
    <details className="mt-6 border-y border-[#0042AF]/20 text-sm leading-6">
      <summary className="min-h-11 cursor-pointer py-3 font-semibold">작품·이미지 출처</summary>
      <div className="space-y-2 pb-4">
        <p>가쓰시카 호쿠사이, 《가나가와 해변의 높은 파도 아래》, 약 1830~32년. 같은 도안의 서로 다른 인쇄본이에요. 화면에서 보이는 차이가 안료 때문이라고 단정할 수는 없어요. 종이, 보존 상태, 촬영과 화면도 영향을 줄 수 있어요.</p>
        {impressions.map((work, index)=><p key={work.id}><a className={quietLink} href={`https://www.metmuseum.org/art/collection/search/${work.id}`} rel="noopener noreferrer" target="_blank">The Met {index===0?'A판':'B판'} 소장 기록 ↗<span className="sr-only"> 새 탭</span></a> · {work.credit}</p>)}
        <p><a className={quietLink} href="https://www.metmuseum.org/hubs/open-access" target="_blank" rel="noopener noreferrer">The Met Open Access · CC0 ↗<span className="sr-only"> 새 탭</span></a></p>
      </div>
    </details>
    <div className="mt-4"><CopyActivityLink target={{edition:'two-waves'}}/></div>
    <Link href="/explore" className={`${quietLink} mt-4 text-sm`}>다른 콘텐츠 둘러보기</Link>
  </article>;
}

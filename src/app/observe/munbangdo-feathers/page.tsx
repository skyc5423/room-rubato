import type { Metadata } from 'next';
import Link from 'next/link';
import { CopyActivityLink } from '@/components/CopyActivityLink';

const title = '꽃병 옆에 꽂힌 것 | Room Rubato';
const description = '책과 그릇이 그려진 문방도에서 작은 꽃병 옆에 꽂힌 것을 찾아보세요.';
const url = 'https://room-rubato.vercel.app/observe/munbangdo-feathers';
const collection = 'https://www.metmuseum.org/art/collection/search/73134';
const detail = '/artworks/met-munbangdo-detail-156109.jpg';
const whole = '/artworks/met-munbangdo-overview-156108.jpg';
const link = 'inline-flex min-h-11 items-center underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';
const card = { url: '/artworks/met-munbangdo-feathers-share.png', width: 1200, height: 630, alt: '문방도 일부. 책 더미 위에 꽃병과 공작 깃털을 꽂은 병이 있어요.' };

export const metadata: Metadata = {
  title, description, alternates: { canonical: url },
  openGraph: { title, description, url, type: 'article', siteName: 'Room Rubato', locale: 'ko_KR', images: [card] },
  twitter: { card: 'summary_large_image', title, description, images: [card] },
};

export default function MunbangdoFeathersPage() {
  return <article className="mx-auto max-w-3xl break-keep px-5 pb-16 pt-6 text-[#010D6E] sm:px-8 sm:pt-32">
    <p className="text-xs font-semibold text-[#0042AF]">그림 관찰 · 기록하지 않아요</p>
    <h1 className="mt-1 font-editorial text-3xl leading-tight sm:text-5xl">꽃병 옆에 꽂힌 것</h1>
    <p className="mt-3 text-sm leading-6 sm:text-base">꽃을 꽂은 작은 병 옆에 길쭉한 병이 있어요. 그 병에 꽂힌 것은 무엇일까요?</p>
    <figure className="mt-4 max-w-[26rem]">
      <svg viewBox="487 252 224 245" width="224" height="245" role="img" aria-labelledby="munbangdo-detail-title" className="block h-auto w-full rounded-xl border border-[#0042AF]/25 bg-[#EDE6D6]">
        <title id="munbangdo-detail-title">작은 꽃병 오른쪽에 길쭉한 병이 있어요. 그 병에 꽂힌 가는 줄기 끝마다 동그란 눈 모양 무늬가 있어요.</title>
        <image href={detail} width="900" height="1200"/>
      </svg>
      <figcaption className="mt-2 text-xs leading-5">《문방도》 일부 · 오른쪽에서 세 번째 폭</figcaption>
    </figure>
    <details className="mt-4 border-y border-[#0042AF]/25 text-sm leading-6">
      <summary className="min-h-11 cursor-pointer py-3 font-semibold focus-visible:outline focus-visible:outline-2">병에 꽂힌 것 확인하기</summary>
      <p>공작 깃털 세 개예요. 줄기를 따라 올라가면 끝마다 눈처럼 둥근 무늬가 보여요.</p>
      <p className="my-3">병풍에는 책뿐 아니라 그릇과 꽃, 붓도 그려져 있어요.</p>
      <figure className="pb-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={whole} alt="책과 여러 물건이 폭마다 그려진 열 폭 병풍 전체" width={1200} height={496} loading="lazy" className="h-auto w-full"/>
        <figcaption className="mt-2 text-xs">오른쪽부터 보는 열 폭 병풍이에요.</figcaption>
      </figure>
    </details>
    <p className="mt-4 text-xs leading-6">작자 미상, 《문방도》, 20세기 초. 메트로폴리탄 미술관(2005.385) · 퍼블릭 도메인. <a className={link} href={collection}>소장품과 원본 보기 →</a></p>
    <div className="mt-3"><CopyActivityLink target={{edition:'munbangdo-feathers'}}/></div>
    <Link href="/explore" className={link}>다른 관찰 활동 보기 →</Link>
  </article>;
}

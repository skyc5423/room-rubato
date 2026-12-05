import type { Metadata } from 'next';
import { CopyActivityLink } from '@/components/CopyActivityLink';
import React from 'react';
import Link from 'next/link';
import {FlavorLanguageStudy} from '@/components/FlavorLanguageStudy';
const url = 'https://room-rubato.vercel.app/observe/flavor';
const title = '풍미의 언어 | Room Rubato';
const description = '가상 예문에서 맛·향·식감을 설명하는 말과 좋고 싫다는 평가를 나눠 보세요.';
export const metadata: Metadata = {
  title, description, alternates: { canonical: url },
  openGraph: {
    title, description, url, type: 'article', locale: 'ko_KR', siteName: 'Room Rubato',
    images: [{ url: '/artwork/room-sketch.jpg', width: 1376, height: 768, alt: '루바토의 방 그림' }],
  },
};
export default function FlavorPage(){
 return <article className="mx-auto max-w-3xl px-5 pb-20 pt-6 text-[#010D6E] sm:pt-28">
  <Link href="/explore" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">← 콘텐츠 둘러보기</Link>
  <p className="mt-4 text-sm text-[#0042AF]">미식 · 문장으로 살펴보기 · 약 3–4분</p>
  <h1 className="mt-2 text-3xl font-semibold">풍미의 언어</h1>
  <p className="mt-3 text-lg leading-8">느낌을 설명하는 말과 좋아한다는 말을 나눠보기</p>
  <FlavorLanguageStudy/>
 <section aria-labelledby="next-activity-title" className="mt-8 rounded-2xl border border-[#0042AF]/25 bg-[#FFFDF7] p-5 sm:p-6">
  <p className="text-sm font-semibold text-[#0042AF]">이어서 해보기</p>
  <h2 id="next-activity-title" className="mt-2 text-xl font-semibold">방에 걸고 싶은 그림이 더 궁금한 그림일까요?</h2>
  <p className="mt-3 text-sm leading-7">두 구성을 보고 방에 걸고 싶은 쪽과 더 이야기해 보고 싶은 쪽을 각각 골라 보세요.</p>
  <Link href="/notes?lesson=context" className="mt-4 inline-flex min-h-12 items-center justify-center rounded-xl bg-[#0042AF] px-5 py-3 text-sm font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">두 그림 구성 비교하기 →</Link>
  <p className="mt-3 text-xs leading-6">이 글은 기록에 남지 않아요. 다음 활동의 선택과 메모는 기본적으로 이 브라우저에 저장돼요.</p>
 </section><div className="mt-5"><CopyActivityLink target={{edition:'flavor'}}/></div></article>;
}

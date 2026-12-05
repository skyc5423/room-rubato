'use client';

import React, {useId, useState} from 'react';
import Link from 'next/link';
import {ArtworkImage} from './ArtworkStudy';
import {CopyActivityLink} from './CopyActivityLink';
import {artworkDetails} from '@/lib/artwork-details';
import {artworkStudies, type ArtworkStudyData} from '@/lib/artwork-studies';
import type {ArtworkComparisonData} from '@/lib/artwork-comparisons';

const control = 'inline-flex min-h-11 items-center rounded-lg px-3 py-2 text-sm font-semibold leading-5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';
const quietLink = `${control} px-0 underline underline-offset-4`;

const firstLooks: Record<string, string> = {
  'light-and-edges': 'A의 주전자 테두리와 B의 물 위 반사를 보세요. 어디까지가 물체인지 쉽게 짚을 수 있나요?',
  'gaze-and-frame': 'A의 손과 잔, B의 꽃과 인물을 보세요. 두 그림에서 눈이 먼저 멈추는 곳은 어디인가요?',
};

export function ArtworkComparison({study}: {study: ArtworkComparisonData}) {
  const [revealed, setRevealed] = useState(false);
  const works = study.workIds.map(id => artworkStudies.find(work => work.id === id)!);

  return (
    <div className="mx-auto max-w-5xl px-4 pb-16 pt-6 sm:pt-32 text-[#010D6E] sm:px-8">
      <header className="max-w-xl">
        <p className="text-sm text-[#0042AF]">작품 두 점 · 저장 없음</p>
        <h1 className="mt-1 font-editorial text-3xl font-semibold leading-tight sm:text-4xl">{study.title}</h1>
        <p className="mt-2 max-w-prose text-sm leading-6 sm:text-base">{firstLooks[study.slug] ?? study.cue}</p>
      </header>

      <section aria-label="나란히 보는 두 작품" className="mt-4 grid grid-cols-2 items-start gap-3 sm:gap-6">
        {works.map((work, index) => (
          <ComparisonArtwork key={work.id} work={work} letter={index === 0 ? 'A' : 'B'} />
        ))}
      </section>

      <p className="mt-4 text-sm leading-6">여기서 보는 내용이나 답은 기록에 남지 않아요.</p>
      <section aria-labelledby="compare-observe" className="mt-5 max-w-2xl border-t border-[#0042AF]/20 pt-5">
        <h2 id="compare-observe" className="text-xl font-semibold">한 번 더 보기</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6 sm:text-base">
          {study.prompts.map(prompt => <li key={prompt}>{prompt}</li>)}
        </ol>
        <button
          type="button"
          className={`${control} mt-4 border border-[#0042AF]/30 bg-white`}
          data-requires-js aria-expanded={revealed}
          aria-controls="comparison-context"
          onClick={() => setRevealed(value => !value)}
        >
          {revealed ? '작품 설명 접기' : '작품 설명 읽기'}
        </button>
        <div id="comparison-context" hidden={!revealed} className="mt-5 space-y-5">
          {revealed && <>
            <div>
              <h3 className="font-semibold">미술관 자료에서 확인한 내용</h3>
              {works.map(work => (
                <p key={work.id} className="mt-2 text-sm leading-6">
                  <strong>{work.titleKo}:</strong> {work.context}{' '}
                  <a className={quietLink} href={work.sourceUrl} target="_blank" rel="noopener noreferrer">
                    미술관 자료 ↗<span className="sr-only">: {work.titleKo}, 새 탭</span>
                  </a>
                </p>
              ))}
            </div>
            <div>
              <h3 className="font-semibold">Room Rubato의 비교 제안</h3>
              <p className="mt-2 text-sm leading-6">{study.reading}</p>
              <p className="mt-2 text-sm leading-6">두 작품은 주제·재료·시대가 달라요. 차이를 한 가지 요소로 설명하거나 취향으로 성격을 판단하는 비교는 아니에요.</p>
            </div>
          </>}
        </div>
      </section>

      <section aria-labelledby="compare-transfer" className="mt-7 max-w-2xl border-t border-[#0042AF]/20 pt-5">
        <h2 id="compare-transfer" className="text-xl font-semibold">일상에서 한 번 더 보기</h2>
        <p className="mt-2 text-sm leading-6 sm:text-base">{study.tomorrow}</p>
        <Link className={`${control} mt-4 bg-[#0042AF] px-4 text-white`} href={`/notes?lesson=${study.lessonId}`}>
          관찰실에서 직접 비교하기 →
        </Link>
        <p className="mt-2 text-xs leading-5">관찰실을 열어도 기존 메모는 바뀌지 않아요.</p>
        <div className="mt-4"><CopyActivityLink target={{comparison: study.slug}} /></div>
        <Link href="/compare" className={`${quietLink} mt-3`}>다른 작품 비교 보기</Link>
      </section>
    </div>
  );
}

/** Each work keeps its own view state, so exploring A never moves B. */
function ComparisonArtwork({work, letter}: {work: ArtworkStudyData; letter: string}) {
  const [detail, setDetail] = useState(false);
  const view = artworkDetails[work.id];
  const imageId = useId();
  const captionId = useId();

  return (
    <figure aria-labelledby={captionId} className="min-w-0 border-t border-[#0042AF]/20 pt-2">
      <div id={imageId}><ArtworkImage work={work} detail={detail} detailView={view} /></div>
      <figcaption className="mt-2 min-w-0">
        <h2 id={captionId} className="break-words text-sm font-semibold leading-5 sm:text-lg">{letter} · {work.titleKo}</h2>
        <p className="mt-1 break-words text-xs leading-5">{work.artist} · {work.date}</p>
        {view && <>
          <button
            type="button"
            className={`${control} mt-2 w-full justify-center border border-[#0042AF]/30 px-2 text-center sm:w-auto sm:px-4`}
            aria-label={`${detail ? "전체 보기" : "부분 확대"}: ${work.titleKo} (${view.label})`}
            data-requires-js aria-pressed={detail}
            aria-controls={imageId}
            onClick={() => setDetail(value => !value)}
          >{detail ? '전체 보기' : '부분 확대'}</button>
          <p className="sr-only" role="status">{detail ? `부분 확대 · ${view.label}` : '작품 전체 · 원본 비율 유지'}</p>
        </>}
        <details className="mt-1 border-b border-[#0042AF]/20">
          <summary className="min-h-11 cursor-pointer py-3 text-xs font-medium underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 sm:text-sm">작품 정보·출처</summary>
          <div className="space-y-2 break-words pb-3 text-xs leading-5 sm:text-sm">
            <p>{view?.prompt || work.question}</p>
            <p>{work.medium} · {work.credit}</p>
            <p>전체 이미지는 원본 비율을 유지해요. 화면에서 보이는 크기와 색은 원작과 다를 수 있어요. 부분 확대는 약 600px 원본 이미지 일부를 키운 보기예요.</p>
            <a className={quietLink} href={work.image} target="_blank" rel="noopener noreferrer">이미지 크게 열기 ↗<span className="sr-only">: {work.titleKo}, 새 탭</span></a>
            <a className={quietLink} href={work.sourceUrl} target="_blank" rel="noopener noreferrer">The Met 작품 자료 ↗<span className="sr-only">: {work.titleKo}, 새 탭</span></a>
            <a className={quietLink} href={work.licenseUrl} target="_blank" rel="noopener noreferrer">이미지 CC0 ↗<span className="sr-only">: {work.titleKo}, 새 탭</span></a>
          </div>
        </details>
      </figcaption>
    </figure>
  );
}

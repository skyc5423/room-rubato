'use client';

import React, {useEffect,useState} from 'react';
import {flavorExamples, flavorSource} from '@/lib/flavor-language';

const summary = 'min-h-11 cursor-pointer rounded-sm py-3 text-sm font-semibold text-[#0042AF] underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';
const quiet = 'inline-flex min-h-11 items-center rounded-sm text-sm text-[#0042AF] underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';

const comparisons = {
  nutty: {
    words: '구운 깨 같은 향이 나고 입안에 부드럽게 남아요. 저는 그 여운이 좋아요.',
    sensed: '구운 깨 같은 향, 입에 남는 부드러운 느낌',
    opinion: '그 느낌이 오래 남아서 좋다.',
    contrast: '같은 향을 느껴도 오래 남는 건 싫을 수 있어요. ‘깨 같다’는 말로 원재료나 알레르기 성분을 확인할 수는 없어요.',
  },
  fresh: {
    words: '한 모금이 차갑고 끝에 신맛이 나요. 저는 그 끝맛이 좋아요.',
    sensed: '차가운 온도, 끝에 남는 신맛',
    opinion: '그 신맛이 좋다.',
    contrast: '차가운 건 좋아도 신맛은 너무 강하다고 느낄 수 있어요. ‘산뜻하다’는 말은 신선도나 안전을 보장하지 않아요.',
  },
  tingle: {
    words: '코끝에는 향이 남고 혀끝은 따끔해요. 향은 좋은데 따끔한 건 싫어요.',
    sensed: '코끝에 남는 향, 혀끝의 따끔함',
    opinion: '향은 좋지만 따끔한 느낌은 싫다.',
    contrast: '따끔함은 기본맛과 다른 자극이에요. 이 문장으로 어떤 향신료를 썼는지는 알 수 없어요.',
  },
} as const;

export function FlavorLanguageStudy() {
  const [selected, setSelected] = useState(0);
  const [ready,setReady]=useState(false);
  useEffect(()=>{setReady(true);},[]);
  const example = flavorExamples[selected];
  const comparison = comparisons[example.id];
  const next = (selected + 1) % flavorExamples.length;

  return <div data-flavor-study className="mt-4">
    <section aria-labelledby="flavor-example-title" className="border-y border-[#0042AF]/20 py-4">
      <p className="text-xs text-[#0042AF]">Room Rubato가 쓴 가상 예문 · 기록 없음</p>
      <div aria-live="polite" aria-atomic="true">
        <h2 id="flavor-example-title" className="mt-2 text-lg font-semibold">{example.label}</h2>
        <blockquote className="mt-2 border-l-2 border-[#0042AF]/40 pl-3 text-base leading-7">“{comparison.words}”</blockquote>
      </div>
      <p className="mt-2 text-sm leading-6">느낌을 묘사한 부분은 어디까지고, 좋고 싫다는 말은 어디부터인가요?</p>
      <details key={example.id} data-flavor-explanation={example.id} className="mt-1">
        <summary className={summary}>느낌과 평가를 나눠 보기</summary>
        <dl className="space-y-2 rounded-lg bg-[#FFFDF7] p-3 text-sm leading-6">
          <div><dt className="font-semibold">느낀 것</dt><dd>{comparison.sensed}</dd></div>
          <div><dt className="font-semibold">좋고 싫은 것</dt><dd>{comparison.opinion}</dd></div>
        </dl>
        <p className="mt-2 text-sm leading-6">{comparison.contrast}</p>
      </details>
      <button data-flavor-example={flavorExamples[next].id} type="button" className={`${quiet} disabled:opacity-55`} disabled={!ready} onClick={() => setSelected(index => (index + 1) % flavorExamples.length)}>
        {next === 0 ? '첫 예문으로 돌아가기' : `다음 예문: ${flavorExamples[next].label}`}
      </button>
      <p role="status" className="min-h-5 text-xs leading-5">{ready?null:'예시를 준비하고 있어요.'}</p>
    </section>

    <details className="mt-2 border-b border-[#0042AF]/20">
      <summary className={summary}>풍미에 관한 참고 자료</summary>
      <div className="pb-4 text-sm leading-6">
        <p>기본맛으로는 단맛·신맛·쓴맛·짠맛·감칠맛 등이 있어요. 향, 식감, 온도, 화끈거리거나 따끔한 화학적 자극도 함께 음식의 풍미를 이뤄요.</p>
        <p className="mt-2">‘고소하다’, ‘산뜻하다’, ‘알싸하다’는 이 예문 속 표현이에요. 같은 말로 어떤 느낌을 가리키는지는 사람과 상황에 따라 달라요. 실제 음식을 맛보거나 성분을 확인하는 활동은 아니에요.</p>
        <a href={flavorSource} target="_blank" rel="noopener noreferrer" className={quiet}>NIDCD · 맛과 풍미를 느끼는 과정<span className="sr-only"> 새 탭</span></a>
        <p className="text-xs leading-5">미국 국립 청각·의사소통장애 연구소의 설명을 참고했어요. 예문은 기관 자료를 옮긴 것이 아니에요.</p>
      </div>
    </details>
  </div>;
}

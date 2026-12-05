'use client';

import React, {useEffect,useState} from 'react';
import {fibreWeaveExamples, plainWeave, fibreWeaveSources, mixedFibreCaseSource} from '@/lib/fibre-weave';

const summary = 'min-h-11 cursor-pointer rounded-sm py-3 text-sm font-semibold text-[#0042AF] underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';
const sourceLink = 'inline-flex min-h-11 items-center text-sm text-[#0042AF] underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';

export function FibreWeaveStudy() {
  const [selected, setSelected] = useState(0);
  const [ready,setReady]=useState(false);
  useEffect(()=>{setReady(true);},[]);
  const example = fibreWeaveExamples[selected];

  return <div data-fibre-study className="mt-4">
    <section aria-labelledby="fibre-examples-title" className="border-y border-[#0042AF]/20 py-4">
      <p className="text-xs text-[#0042AF]">옷 라벨을 흉내 낸 가상 예시 · 기록 없음</p>
      <h2 id="fibre-examples-title" className="mt-2 text-lg font-semibold">두 라벨에서 바뀐 말은 하나예요.</h2>
      <p className="mt-1 text-sm leading-6">무엇으로 만들었는지, 어떻게 짰는지. 어느 쪽이 바뀌었나요?</p>
      <div className="mt-3 grid grid-cols-2 gap-2" aria-live="polite" aria-atomic="true">
        {[example.a, example.b].map((label, index) => {
          const [, material, weave] = label.split(' · ');
          return <div key={index} className="min-w-0 rounded-lg bg-[#FFFDF7] p-3">
            <p className="text-xs font-semibold text-[#0042AF]">라벨 {index === 0 ? 'A' : 'B'}</p>
            <p className="mt-1 break-words text-sm font-semibold">{material}</p>
            <p className="mt-1 break-words text-sm">{weave}</p>
          </div>;
        })}
      </div>
      <details key={example.id} data-fibre-explanation={example.id} className="mt-1">
        <summary className={summary}>바뀐 말 확인하기</summary>
        <p className="text-sm leading-6">{example.explanation}</p>
        <p className="mt-2 text-sm leading-6">실의 굵기나 마감은 적혀 있지 않아요. 이것만으로 촉감이나 광택, 품질은 알 수 없어요.</p>
      </details>
      <button type="button" data-fibre-example={fibreWeaveExamples[1-selected].id} disabled={!ready} onClick={() => setSelected(index => 1-index)} className={`${sourceLink} disabled:opacity-55`}>
        {selected === 0 ? '다른 라벨도 비교하기' : '첫 라벨로 돌아가기'}
      </button>
      <p role="status" className="min-h-5 text-xs leading-5">{ready?null:'예시를 준비하고 있어요.'}</p>
    </section>

    <details className="mt-2 border-b border-[#0042AF]/20">
      <summary className={summary}>평직 도식과 실제 직물 사례</summary>
      <div className="space-y-3 pb-4 text-sm leading-6">
        <p>실크는 섬유, 새틴 조직은 실이 교차하는 방식이에요. 여기서 ‘새틴’은 상품명이 아니라 직물의 짜임을 뜻해요.</p>
        <p>평직에서는 가로로 가는 씨실이 세로로 놓인 날실의 위와 아래를 번갈아 지나가요.</p>
        <figure>
          <svg viewBox="0 0 240 240" role="img" aria-label="평직 교차 도식. 첫째 줄의 세로 날실은 가로 씨실보다 위와 아래를 번갈아 지나고, 둘째 줄은 아래부터 시작합니다." className="mx-auto w-full max-w-52 rounded-lg bg-[#FFFDF7]">
            {plainWeave.flatMap((row,r) => row.map((above,c) => <g key={`${r}:${c}`} transform={`translate(${c*36+12} ${r*36+12})`}>
              <path d="M18 0V36 M0 18H36" stroke="#a8aca4" strokeWidth="10"/>
              <path d={above ? 'M18 0V36' : 'M0 18H36'} stroke="#FFFDF7" strokeWidth="16"/>
              <path d={above ? 'M18 0V36' : 'M0 18H36'} stroke="#0042AF" strokeWidth="10"/>
            </g>))}
          </svg>
          <figcaption className="mt-2 text-xs leading-5">Room Rubato의 설명용 도식. 평직의 교차를 나타내며 실제 촉감이나 새틴 조직은 보여주지 않아요.</figcaption>
        </figure>
        <p>메트로폴리탄 미술관 연구진은 마디나 시타라의 일부 천에서 얇은 실크 날실과 더 굵은 면 씨실을 확인했어요. 이 천의 새틴 조직에서는 실크 날실이 표면을 주로 덮어요. 모든 새틴이 그런 것은 아니에요.</p>
        <a href={mixedFibreCaseSource} target="_blank" rel="noopener noreferrer" className={sourceLink}>The Met · 마디나 시타라 연구, 82쪽 (PDF)<span className="sr-only"> 새 탭</span></a>
      </div>
    </details>

    <details className="border-b border-[#0042AF]/20">
      <summary className={summary}>참고한 자료</summary>
      <ul className="pb-3">{fibreWeaveSources.map(source => <li key={source.url}>
        <a href={source.url} target="_blank" rel="noopener noreferrer" className={sourceLink}>{source.title}<span className="sr-only"> 새 탭</span></a>
      </li>)}</ul>
      <p className="pb-4 text-xs leading-5">라벨과 도식은 Room Rubato에서 만들었어요. 기관이 만든 문항이나 공동 개발 콘텐츠가 아니에요.</p>
    </details>
  </div>;
}

'use client';

import { GuestAnswerSaveStatus } from '@/components/GuestAnswerSaveStatus';
import { recordedChoice } from '@/lib/recorded-choice';
import { CurationSources } from '@/components/CurationSources';
import { UnavailableResult } from '@/components/UnavailableResult';
import { CurationScope } from '@/components/CurationScope';
import { ResultEvidence } from '@/components/ResultEvidence';
import { recordedAxisScore } from '@/lib/result-evidence';
import React, { useEffect, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  ALL_MASTER_DOMAINS,
  getDomainBySlug,
} from '@/lib/domains-index';
import { usePersonaStore } from '@/lib/persona-store';
import { getRoomObjectBySlug } from '@/lib/room-objects';
import {
  SpecimenPlate,
  QUESTION_OPTION_IMAGES,
} from '@/components/SpecimenPlate';

export default function DomainDetailPage() {
  const params = useParams<{ slug: string }>();
  const domain = getDomainBySlug(params.slug);
  const roomObj = getRoomObjectBySlug(params.slug);
  const { state, isHydrated, currentUserId, recordQuestionChoice, recordCurationFeedback } =
    usePersonaStore();

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<
    {
      questionId: string;
      chosenOption: 'A' | 'B';
      responseTimeMs: number;
    }[]
  >([]);
  const [viewMode, setViewMode] = useState<'questions' | 'result'>('questions');
  const [finishedHere, setFinishedHere] = useState(false);

  const questionStartRef = useRef<number>(Date.now());
  const selectingRef = useRef(false);
  const nextFocus = useRef(false);
  const stepRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    questionStartRef.current = Date.now();
    selectingRef.current = false;
    if (nextFocus.current) {
      nextFocus.current = false;
      stepRef.current?.focus();
    }
  }, [currentIdx, viewMode, params.slug]);

  useEffect(() => {
    setCurrentIdx(0);
    setAnswers([]);
    setFinishedHere(false);
    // URL parameters must never create synthetic answers or skip required questions.
    setViewMode(isHydrated && domain && state.completedDomains[domain.id] ? 'result' : 'questions');
  }, [params.slug, currentUserId, isHydrated]);


  if (!domain) {
    return (
      <div className="max-w-[760px] mx-auto px-6 pt-6 sm:pt-32 pb-24 text-center">
        <h1 className="font-editorial text-[24px] text-[#010D6E] mb-4">
          찾으시는 분야가 없습니다
        </h1>
        <Link href="/" className="btn-cobalt px-5 py-2.5 text-[14px]">
          <span>방 화면으로 돌아가기</span>
        </Link>
      </div>
    );
  }

  if (!isHydrated) {
    return <div className="max-w-[980px] mx-auto px-4 pt-6 sm:pt-28 pb-20 sm:px-6">
      <div className="mb-3 sm:mb-6">
        <Link href="/#room-stage" className="inline-flex min-h-11 items-center text-sm text-[#0042AF] underline underline-offset-4">← 방으로 돌아가기</Link>
      </div>
      <div className="paper-sheet rounded-2xl p-3 sm:rounded-3xl sm:p-6 md:p-9">
        <h1 className="font-editorial text-[20px] text-[#010D6E] sm:text-[23px]">{domain.shortTitle} 취향 찾기</h1>
        <p data-requires-js role="status" className="mt-1 text-sm leading-6">저장된 선택을 확인하고 있어요.</p>
        <noscript><p className="mt-1 text-sm leading-6">취향 질문에 답하려면 자바스크립트를 켜 주세요.</p><Link href="/explore" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">자바스크립트 없이 콘텐츠 둘러보기 →</Link></noscript>
      </div>
    </div>;
  }

  const existingCompletion = state.completedDomains[domain.id];
  const showResultView = viewMode === 'result';
  const currentQuestion = domain.questions[currentIdx] ?? domain.questions[0];

  const handlePreviousQuestion = () => {
    if (currentIdx === 0 || selectingRef.current || showResultView) return;
    selectingRef.current = true;
    nextFocus.current = true;
    setAnswers(answers.slice(0, currentIdx - 1));
    setCurrentIdx(currentIdx - 1);
  };

  const handleSelectOption = (choice: 'A' | 'B') => {
    if (!isHydrated || selectingRef.current || !currentQuestion || answers.length >= domain.questions.length) return;
    selectingRef.current = true;
    nextFocus.current = true;
    const elapsed = Math.max(250, Date.now() - questionStartRef.current);
    const updated = [
      ...answers,
      {
        questionId: currentQuestion.id,
        chosenOption: choice,
        responseTimeMs: elapsed,
      },
    ];

    if (currentIdx + 1 < domain.questions.length) {
      setAnswers(updated);
      setCurrentIdx(currentIdx + 1);
    } else {
      setFinishedHere(true);
      recordQuestionChoice({
        domain,
        answers: updated,
      });
      setAnswers([]);
      setCurrentIdx(0);
      setViewMode('result');
    }
  };

  const matchedPhenotype = existingCompletion
    ? domain.phenotypes.find(
        (p) => p.id === existingCompletion.matchedPhenotypeId
      )
    : undefined;

  const nextDomain = ALL_MASTER_DOMAINS.find(
    (item) => item.id !== domain.id && !state.completedDomains[item.id]
  );

  return (
    <div className="max-w-[980px] mx-auto px-4 pt-6 sm:pt-28 pb-20 sm:px-6">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3 sm:mb-6">
        <Link href={showResultView ? '/research' : '/#room-stage'} className="inline-flex min-h-11 items-center text-sm text-[#0042AF] underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
          {showResultView ? '← 내 취향 기록' : '← 방으로 돌아가기'}
        </Link>
        {!showResultView && currentIdx > 0 && <button type="button" onClick={handlePreviousQuestion}
          className="inline-flex min-h-11 items-center px-2 text-sm text-[#0042AF] underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">← 이전 질문</button>}

        {showResultView ? (
          <button
            type="button"
            onClick={() => {
              nextFocus.current = true;
              setAnswers([]);
              setCurrentIdx(0);
              setFinishedHere(false);
              setViewMode('questions');
            }}
            className="btn-cream min-h-11 px-3 py-2 text-sm"
          >
            <span>질문 다시 선택하기</span>
          </button>
        ) : existingCompletion ? (
          <button
            type="button"
            onClick={() => {
              nextFocus.current = true;
              setAnswers([]);
              setCurrentIdx(0);
              setViewMode('result');
            }}
            className="btn-cream min-h-11 px-3 py-2 text-sm"
          >
            <span>이전 결과 보기 →</span>
          </button>
        ) : null}
      </div>

      {!showResultView ? (
        <div className="paper-sheet rounded-2xl p-3 sm:rounded-3xl sm:p-6 md:p-9">
          <div className="mb-4 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-2 border-b border-[#0042AF]/15 pb-3 sm:mb-6 sm:gap-4 sm:pb-5">
            <div className="flex items-center gap-4">
              {roomObj && (
                <div className="hidden w-16 h-16 rounded-2xl overflow-hidden border border-[#0042AF]/25 bg-[#F7EFE1] shrink-0 sm:block">
                  <img
                    src={roomObj.artworkUrl}
                    alt={roomObj.objectName}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div>
                <h1 className="font-editorial text-[20px] text-[#010D6E] sm:text-[23px]">{domain.shortTitle} 취향 찾기</h1>
                {currentIdx === 0 && !existingCompletion && <p className="mt-0.5 text-xs leading-5 text-[#010D6E]/85">로그인 없이 시작할 수 있어요.</p>}
              </div>
            </div>

            <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
              <span className="whitespace-nowrap rounded-full border border-[#0042AF]/25 bg-[#FEF1D0] px-2 py-1 text-xs font-semibold text-[#0042AF] sm:px-3">
                질문 {currentIdx + 1} / {domain.questions.length}
              </span>
              <div aria-hidden="true" className="hidden items-center gap-1 sm:flex">
                {domain.questions.map((q, i) => (
                  <span
                    key={q.id}
                    className={`h-1.5 rounded-full transition-all ${
                      i === currentIdx
                        ? 'w-5 bg-[#D4653B]'
                        : i < currentIdx
                          ? 'w-2.5 bg-[#0042AF]'
                          : 'w-2 bg-[#0042AF]/20'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div ref={stepRef} tabIndex={-1} role="group" aria-labelledby="taste-question" aria-describedby="taste-progress-note" className="mx-auto mb-3 max-w-[700px] scroll-mt-6 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 sm:mb-6 sm:scroll-mt-28">
            <h2 id="taste-question" className="font-editorial text-[18px] leading-snug text-[#010D6E] sm:text-[24px]">
              Q{currentIdx + 1}. {currentQuestion.prompt}
            </h2>
            {currentQuestion.contextHint && <p className="mt-1 text-xs leading-5 text-[#0042AF]">{currentQuestion.contextHint}</p>}
            <p id="taste-progress-note" className="mt-1 text-xs leading-5 text-[#010D6E]/85">
              <span className="sr-only">{domain.questions.length}개 중 {answers.length}개 선택. </span>
              {existingCompletion
                ? '마지막 질문까지 새로 고르면 이전 결과를 바꿔요.'
                : '마지막 질문까지 골라야 답이 저장돼요.'}
            </p>
          </div>

          {currentIdx + 1 === domain.questions.length && <p id="taste-final-note" className="sr-only">이 답을 고르면 결과가 열려요.</p>}
          <div role="group" aria-labelledby="taste-question" className="grid grid-cols-2 items-stretch gap-2.5 sm:gap-6">
            {(['A', 'B'] as const).map((optKey) => {
              const opt =
                optKey === 'A'
                  ? currentQuestion.optionA
                  : currentQuestion.optionB;
              return (
                <div key={optKey} className="paper-postcard relative group flex min-w-0 flex-col justify-between rounded-xl p-2.5 text-left sm:rounded-2xl sm:p-5">
                  <div className="min-w-0">
                    <div className="max-sm:[&>div]:mb-2 max-sm:[&>div>div:first-child]:!h-28 max-sm:[&>div>div:first-child>span]:hidden max-sm:[&>div>div:nth-child(2)]:hidden">
                      <SpecimenPlate
                        variant={optKey}
                        domainId={domain.id}
                        questionId={currentQuestion.id}
                        visualTone={opt.visualTone}
                      />
                    </div>
                    <h3 id={`taste-option-${optKey}`} className="mb-1 break-keep font-editorial text-sm font-semibold leading-snug text-[#010D6E] sm:text-lg">
                      <span className="mr-1 text-xs text-[#0042AF]">{optKey}</span>{opt.title}
                    </h3>
                    <p id={`taste-context-${optKey}`} className="text-xs leading-5 text-[#010D6E]/85 sm:text-sm">
                      {opt.description}
                    </p>
                  </div>
                  <span aria-hidden="true" className="mt-2 border-t border-[#0042AF]/15 pt-2 text-xs font-semibold text-[#0042AF] sm:mt-4 sm:text-sm">
                    {currentIdx + 1 === domain.questions.length ? '고르고 결과 보기 →' : '이쪽 고르기 →'}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleSelectOption(optKey)}
                    aria-labelledby={`taste-option-${optKey}`}
                    aria-describedby={`taste-context-${optKey}${currentIdx + 1 === domain.questions.length ? ' taste-final-note' : ''}`}
                    className="absolute inset-0 z-10 h-full w-full rounded-[inherit] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                  />
                </div>
              );
            })}
          </div>
        </div>
      ) : !matchedPhenotype ? (
        <div ref={stepRef} tabIndex={-1} role="group" aria-label="저장된 결과 확인" className="paper-sheet scroll-mt-6 rounded-2xl p-4 focus-visible:outline focus-visible:outline-2 sm:scroll-mt-28 md:p-10"><UnavailableResult domain={domain} scores={existingCompletion?.axisScores} log={state.choiceTelemetryLog}/></div>
      ) : (
        <div className="space-y-8">
          <div className="paper-sheet rounded-2xl p-4 sm:rounded-3xl sm:p-7 md:p-10">
            <div ref={stepRef} tabIndex={-1} role="group" aria-labelledby="taste-result-title" className="mb-6 flex scroll-mt-6 flex-col items-start gap-4 rounded-lg focus-visible:outline focus-visible:outline-2 sm:scroll-mt-28 sm:flex-row sm:gap-6">
              {roomObj && (
                <div className="hidden h-36 w-36 shrink-0 overflow-hidden rounded-2xl border border-[#0042AF]/30 bg-[#FFF9EB] sm:block">
                  <img
                    src={roomObj.artworkUrl}
                    alt={roomObj.objectName}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div>
                <p className="mb-1.5 text-xs font-semibold text-[#0042AF]">{domain.shortTitle} 취향 결과</p>
                <h1 id="taste-result-title" className="mb-3 font-editorial text-[24px] leading-snug text-[#010D6E] md:text-[28px]">{matchedPhenotype.name}</h1>
                <ResultEvidence domain={domain} scores={existingCompletion?.axisScores}/>
                {finishedHere && <GuestAnswerSaveStatus />}
              </div>
            </div>

            <details className="mb-5 rounded-xl border border-[#0042AF]/20 bg-[#FFFDF7] px-3 sm:px-5">
              <summary className="cursor-pointer py-3 text-sm font-semibold text-[#0042AF] focus-visible:outline focus-visible:outline-2">
                내 답이 기울어진 방향
              </summary>
              <p className="mb-3 text-xs leading-5">문항 가중치를 더한 방향만 보여요. 다른 사람과 비교한 점수가 아니에요.</p>
              <ul className="mb-3 space-y-2 text-sm leading-6">
                {domain.axes.map((axis) => {
                  const score = recordedAxisScore(existingCompletion?.axisScores, axis.axisKey);
                  return (
                    <li key={axis.axisKey} className="border-t border-[#0042AF]/15 pt-2">
                      <span className={score !== undefined && score < 0 ? 'font-bold' : ''}>{axis.leftLabel}</span>
                      <span aria-hidden="true"> / </span>
                      <span className={score !== undefined && score > 0 ? 'font-bold' : ''}>{axis.rightLabel}</span>
                      <p className="text-xs">{score === undefined ? '저장된 점수 없음' : score === 0 ? '어느 쪽으로도 기울지 않았어요.' : `${score < 0 ? axis.leftLabel : axis.rightLabel} 쪽으로 기울었어요.`}</p>
                    </li>
                  );
                })}
              </ul>
            </details>

            <details className="mb-5 rounded-xl border border-[#0042AF]/20 bg-[#FFFDF7] px-3 sm:px-5">
              <summary className="cursor-pointer py-3 text-sm font-semibold text-[#0042AF] focus-visible:outline focus-visible:outline-2">다른 스타일 예시</summary>
              <div className="mb-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {domain.phenotypes.map((p) => {
                  const isMine = p.id === matchedPhenotype.id;
                  return (
                    <div
                      key={p.id}
                      className={`rounded-xl p-3 border transition-all ${
                        isMine
                          ? 'bg-[#0042AF] text-[#FEF1D0] border-[#0042AF] shadow-sm'
                          : 'bg-[#FFFDF7] text-[#010D6E] border-[#0042AF]/15 opacity-80'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className="text-[13px] font-bold leading-snug">
                          {p.name}
                        </span>
                        {isMine && (
                          <span className="px-2 py-0.5 rounded-full bg-terracotta-ink text-[#FFFDF7] text-[10.5px] font-semibold shrink-0">
                            이번 결과
                          </span>
                        )}
                      </div>
                      <p
                        className={`text-[11.5px] line-clamp-2 leading-[1.45] ${
                          isMine ? 'text-[#FEF1D0]/90' : 'text-[#010D6E]/70'
                        }`}
                      >
                        {p.summary}
                      </p>
                    </div>
                  );
                })}
              </div>
            </details>

            <div className="mb-6">
              <h2 className="mb-2.5 text-base font-semibold text-[#010D6E]">내가 고른 답</h2>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {domain.questions.map((q, idx) => {
                  const chosenSide = recordedChoice(state.choiceTelemetryLog,domain.id,q.id);
                        if(!chosenSide)return <div key={q.id} className="rounded-xl border border-[#0042AF]/20 bg-[#FFFDF7] p-3"><span className="text-xs text-[#0042AF]">Q{idx+1}</span><p className="mt-2 text-sm text-[#010D6E]">저장된 선택 없음</p></div>;
                  const chosenOpt =
                    chosenSide === 'A' ? q.optionA : q.optionB;
                  const imgSrc =
                    QUESTION_OPTION_IMAGES[q.id]?.[chosenSide] ??
                    roomObj?.artworkUrl ??
                    '/artwork/room-colored.jpg';
                  return (
                    <div
                      key={q.id}
                      className="rounded-xl bg-[#FFFDF7] border border-[#0042AF]/20 p-2.5 flex flex-col gap-1.5"
                    >
                      <div className="w-full h-24 rounded-lg overflow-hidden bg-[#F7EFE1] border border-[#0042AF]/15">
                        <img
                          src={`${imgSrc}?v=5`}
                          alt={chosenOpt.title}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <span className="text-[11px] font-semibold text-[#0042AF]">
                        Q{idx + 1} · 선택 {chosenSide}
                      </span>
                      <p className="text-[11.5px] text-[#010D6E] font-medium line-clamp-2 leading-[1.35]">
                        {chosenOpt.title}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-5 border-t border-[#0042AF]/15">
              <div className="rounded-2xl bg-[#FEF1D0]/60 p-5 border border-[#0042AF]/20">
                <h2 className="font-editorial text-[16px] text-[#010D6E] mb-3">
                  함께 살펴볼 기준
                </h2>
                <ul className="space-y-2 text-[14px] text-[#010D6E]/85">
                  {matchedPhenotype.decisionGuide.map((rule, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="font-bold text-terracotta-ink">
                        {idx + 1}.
                      </span>
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl bg-[#FFFDF7] p-5 border border-[#0042AF]/20">
                <CurationScope headingLevel={2}/>
                <div className="space-y-3">
                  {matchedPhenotype.curations.map((rec) => {
                    const feedback = state.curationFeedbackLog.find(
                      (f) => f.curationId === rec.id
                    )?.reaction;
                    return (
                      <div
                        key={rec.id}
                        className="pb-2.5 border-b border-[#0042AF]/10 last:border-b-0 last:pb-0"
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-[14px] font-semibold text-[#010D6E]">
                            {rec.title}
                          </span>
                          <span className="text-[11.5px] text-[#0042AF]/75">
                            {rec.category}
                          </span>
                        </div>
                        <p className="text-[12.5px] text-[#010D6E]/75 mt-0.5">
                          {rec.reason}
                        </p>
                              <CurationSources id={rec.id}/>
                        <div className="mt-1.5 flex gap-2 text-[11.5px]">
                          <button
                            type="button"
                            onClick={() =>
                              recordCurationFeedback({
                                curationId: rec.id,
                                domainId: domain.id,
                                phenotypeId: matchedPhenotype.id,
                                reaction: 'resonant',
                              })
                            }
                            className={`min-h-11 px-2.5 py-1 rounded-full border ${
                              feedback === 'resonant'
                                ? 'bg-[#0042AF] text-[#FEF1D0] border-[#0042AF]'
                                : 'border-[#0042AF]/30 text-[#0042AF]'
                            }`}
                          >
                            마음에 듦 👍
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              recordCurationFeedback({
                                curationId: rec.id,
                                domainId: domain.id,
                                phenotypeId: matchedPhenotype.id,
                                reaction: 'not_me',
                              })
                            }
                            className={`min-h-11 px-2.5 py-1 rounded-full border ${
                              feedback === 'not_me'
                                ? 'bg-terracotta-ink text-[#FFFDF7] border-terracotta-ink'
                                : 'border-[#0042AF]/30 text-[#0042AF]/80'
                            }`}
                          >
                            내 취향 아님
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <section className="border-t border-[#0042AF]/25 pt-5" aria-labelledby="next-taste">
            <h2 id="next-taste" className="text-lg font-semibold">다음에 해볼 것</h2>
            <p className="mt-2 text-sm leading-6">{nextDomain ? '아직 답하지 않은 분야예요.' : '작품을 비교하거나 빛을 직접 바꿔 보세요.'}</p>
            <Link href={nextDomain ? `/domain/${nextDomain.slug}` : '/explore'} className="mt-2 inline-flex min-h-11 items-center rounded-xl bg-[#0042AF] px-4 py-2 text-sm font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
              {nextDomain ? `${nextDomain.shortTitle} 취향 찾기` : '관찰 콘텐츠 둘러보기'}
            </Link>
          </section>
        </div>
      )}
    </div>
  );
}

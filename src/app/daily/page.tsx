'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {storedSeconds} from '@/lib/result-display';
import { koreanDay } from '@/lib/daily-date';
import { ALL_MASTER_DOMAINS, DAILY_PULSE_QUESTIONS } from '@/lib/domains-index';
import { usePersonaStore } from '@/lib/persona-store';
import { SpecimenPlate } from '@/components/SpecimenPlate';

// Display-only examples: the underlying question IDs, choices and storage stay the same.
const copy: Record<string, { question: string; A: [string, string]; B: [string, string]; context: string }> = {
  'daily-pulse-1': {
    question: '처음 만나는 사람을 보러 갈 때 어떤 옷을 입을까요?',
    A: ['기본 셔츠와 재킷', '색과 모양이 단정한 옷을 입어요.'],
    B: ['한 가지 포인트가 있는 옷', '평소 좋아하는 색이나 모양을 하나 골라요.'],
    context: '친구가 첫 만남에는 기본 셔츠와 재킷이 더 어울릴 것 같다고 말해요.',
  },
  'daily-pulse-2': {
    question: '금요일 밤, 두 영화 중 무엇을 틀까요?',
    A: ['연출이 낯선 신작', '새로운 방식으로 이야기를 풀어가는 영화예요.'],
    B: ['이야기를 따라가기 쉬운 영화', '익숙한 흐름으로 편하게 볼 수 있는 영화예요.'],
    context: '평론가는 신작을 추천하고, 친구는 보기 편한 영화를 권한다고 상상해 보세요.',
  },
};
const scenarios: Record<string, string> = {
  'daily-pulse-3': '함께 사는 사람이 사진을 놓으면 방이 더 따뜻해 보일 것 같다고 말해요.',
  'daily-pulse-4': '친구가 오늘은 먹어보지 않은 메뉴를 권해요.',
  'daily-pulse-5': '함께 온 친구가 전시 전체를 둘러보고 싶어 해요.',
  'daily-pulse-6': '음악을 잘 아는 지인이 강약과 타이밍이 크게 바뀌는 연주를 권해요.',
  'daily-pulse-7': '독서 모임에서 한 사람이 열린 결말을 더 오래 생각하게 된다고 말해요.',
  'daily-pulse-8': '동행은 계획 없이 골목을 걸어 다니고 싶어 해요.',
};

export default function DailyPulsePage() {
  const { state, isHydrated, currentUserId, authUser, recordDailyPulseShift } = usePersonaStore();
  const [questionIdx, setQuestionIdx] = useState(0);
  const [draftPhase, setPhase] = useState<'phase1' | 'phase2' | 'done'>('phase1');
  const [draftPhase1Choice, setPhase1Choice] = useState<'A' | 'B' | null>(null);
  const [draftPhase1TimeMs, setPhase1TimeMs] = useState<number>(1500);
  const [draftPhase2Choice, setPhase2Choice] = useState<'A' | 'B' | null>(null);

  const startRef = useRef<number>(Date.now());
  const pulse = DAILY_PULSE_QUESTIONS[questionIdx];
  const editorial = copy[pulse.id];
  const moveFocus = useRef(false);
  const stepHeading = useRef<HTMLHeadingElement>(null);
  const questionPicker = useRef<HTMLDetailsElement>(null);
  const choiceLabel = (letter: 'A' | 'B') =>
    editorial?.[letter][0] ?? (letter === 'A' ? pulse.optionA.label : pulse.optionB.label);
  const relatedDomain = ALL_MASTER_DOMAINS.find(domain => domain.id === pulse.domainId);
  const [today, setToday] = useState(() => koreanDay(Date.now()));
  useEffect(() => {
    const refreshDay = () => setToday(koreanDay(Date.now()));
    const timer = setInterval(refreshDay, 1000);
    window.addEventListener('focus', refreshDay);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', refreshDay);
    };
  }, []);
  // A completed pulse is persisted in the account/guest store, not component state.
  const saved = state.dailyShiftLog.filter((entry) => entry.pulseId === pulse.id && koreanDay(entry.timestamp) === today).at(-1);
  const phase = saved ? 'done' : draftPhase;
  const phase1Choice = saved?.phase1Choice ?? draftPhase1Choice;
  const phase2Choice = saved?.phase2ChoiceAfterSocialProof ?? draftPhase2Choice;
  const phase1TimeMs = saved ? saved.phase1ResponseTimeMs : draftPhase1TimeMs;

  useEffect(() => {
    setPhase('phase1');
    setPhase1Choice(null);
    setPhase2Choice(null);
    startRef.current = Date.now();
  }, [currentUserId, today]);

  useEffect(() => {
    if (moveFocus.current && stepHeading.current) {
      stepHeading.current.focus();
      moveFocus.current = false;
    }
  }, [phase, questionIdx]);

  if (!isHydrated) {
    return <div className="px-6 pt-6 sm:pt-28" role="status">응답을 불러오고 있어요.</div>;
  }


  const handlePhase1Select = (choice: 'A' | 'B') => {
    const elapsed = Math.max(250, Date.now() - startRef.current);
    moveFocus.current = true;
    setPhase1Choice(choice);
    setPhase1TimeMs(elapsed);
    setPhase('phase2');
  };

  const handlePhase2Select = (finalChoice: 'A' | 'B') => {
    if (!phase1Choice || saved) return;
    moveFocus.current = true;
    setPhase2Choice(finalChoice);
    recordDailyPulseShift({
      pulseId: pulse.id,
      phase1Choice,
      phase1ResponseTimeMs: phase1TimeMs,
      phase2ChoiceAfterSocialProof: finalChoice,
    });
    setPhase('done');
  };

  const handleSwitchQuestion = (idx: number) => {
    if (idx === questionIdx) return;
    moveFocus.current = true;
    if (questionPicker.current) questionPicker.current.open = false;
    setQuestionIdx(idx);
    setPhase('phase1');
    setPhase1Choice(null);
    setPhase2Choice(null);
    startRef.current = Date.now();
  };

  const didShift =
    phase1Choice && phase2Choice && phase1Choice !== phase2Choice;

  return (
    <div className="max-w-[980px] mx-auto px-6 pt-6 sm:pt-28 pb-20 space-y-3 sm:space-y-5">
      <h1 className="font-editorial text-[28px] sm:text-[34px] text-[#010D6E]">오늘의 질문</h1>
      <section className="paper-sheet rounded-2xl p-3 sm:rounded-3xl sm:p-7 md:p-10" aria-labelledby="daily-question">
        <p className="text-[13px] text-terracotta-ink font-semibold mb-2">
          가상 질문 · {pulse.dayLabel.replace('오늘의 질문 · ', '')}
        </p>
        <h2 id="daily-question" ref={phase === 'phase1' ? stepHeading : undefined} tabIndex={phase === 'phase1' ? -1 : undefined}
          className="font-editorial text-[22px] md:text-[26px] text-[#010D6E] leading-[1.42] mb-3 sm:mb-5">
          {editorial?.question ?? pulse.questionText}
        </h2>

        {phase === 'phase1' && (
          <div>
            <p className="mb-2 text-sm text-[#010D6E]/80 sm:mb-4">하나를 고르고, 상황이 바뀌면 한 번 더 골라보세요.</p>
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4 items-stretch">
            {(['A', 'B'] as const).map((optKey) => {
              const opt = optKey === 'A' ? pulse.optionA : pulse.optionB;
              return (
                <div key={optKey} className="paper-postcard relative min-w-0 text-left rounded-xl p-2 sm:rounded-2xl sm:p-6 flex flex-col justify-between group">
                  <div>
                    <div className="max-sm:[&>div]:mb-2 max-sm:[&>div>div:first-child]:!h-28 max-sm:[&>div>div:first-child>span]:hidden max-sm:[&>div>div:nth-child(2)]:hidden">
                      <SpecimenPlate variant={optKey} domainId={pulse.domainId} questionId={pulse.id} visualTone={opt.label} />
                    </div>
                    <h3 id={`daily-option-${optKey}`} className="break-words font-editorial text-sm sm:text-[18px] text-[#010D6E] leading-[1.45] mb-1 sm:mb-2">
                      <span className="mr-1 text-xs text-[#0042AF] sm:hidden">{optKey}</span>{choiceLabel(optKey)}
                    </h3>
                    <p id={`daily-option-detail-${optKey}`} className="break-words text-xs sm:text-sm text-[#010D6E]/75 leading-[1.6]">
                      {editorial?.[optKey][1] ?? opt.desc}
                    </p>
                  </div>
                  <div className="mt-2 sm:mt-5 pt-2 sm:pt-3 border-t border-[#0042AF]/15 flex items-center justify-between gap-1 text-xs text-[#0042AF]">
                    <span>이 답변 선택하기</span>
                    <span aria-hidden="true">→</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handlePhase1Select(optKey)}
                    aria-labelledby={`daily-option-${optKey}`}
                    aria-describedby={`daily-option-detail-${optKey}`}
                    className="absolute inset-0 z-10 h-full w-full rounded-[inherit] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                  />
                </div>
              );
            })}
            </div>
          </div>
        )}

        {phase === 'phase2' && phase1Choice && (
          <div className="rounded-2xl bg-[#FEF1D0]/70 border border-[#0042AF]/25 p-4 sm:p-6">
            <h3 ref={stepHeading} tabIndex={-1} className="font-semibold text-[#010D6E] mb-2">이런 상황이라면?</h3>
            <p className="text-sm text-[#010D6E]/80 mb-2">실제 의견이나 통계가 아닌 가상 상황이에요.</p>
            <p className="text-base text-[#010D6E] leading-7 mb-3">
              {editorial?.context ?? scenarios[pulse.id] ?? pulse.socialProofNudge.nudgePrompt.replace(/^가상의 상황입니다\.\s*/, '')}
            </p>
            <dl className="space-y-1 mb-3 text-sm text-[#010D6E]/80">
              <div><dt className="inline font-semibold">처음 고른 답: </dt><dd className="inline">{choiceLabel(phase1Choice)}</dd></div>
              <div><dt className="inline font-semibold">다른 답: </dt><dd className="inline">{choiceLabel(phase1Choice === 'A' ? 'B' : 'A')}</dd></div>
            </dl>
            <div className="flex flex-col sm:flex-row gap-3">
              <button type="button" onClick={() => handlePhase2Select(phase1Choice)}
                className="btn-cream min-h-11 px-5 py-3 text-[14px] justify-center">
                처음 선택 유지하기
              </button>
              <button type="button" onClick={() => handlePhase2Select(phase1Choice === 'A' ? 'B' : 'A')}
                className="btn-cream min-h-11 px-5 py-3 text-[14px] justify-center">
                다른 답으로 바꾸기
              </button>
            </div>
            <p className="mt-4 text-xs leading-5 text-[#010D6E]/80">
              {authUser ? '두 답과 처음 고르기까지 걸린 시간을 계정 기록에 남겨요.' : '두 답과 처음 고르기까지 걸린 시간을 이 브라우저에 남겨요.'}
            </p>
          </div>
        )}

        {phase === 'done' && (
          <div className="rounded-2xl bg-[#FEF1D0]/75 border border-[#0042AF]/25 p-4 sm:p-6">
            <h3 ref={stepHeading} tabIndex={-1} className="font-editorial text-[19px] text-[#010D6E] mb-2">
              {didShift
                ? '가상 상황을 읽고 선택을 바꾸셨네요'
                : '가상 상황을 읽은 뒤에도 처음 선택을 유지하셨네요'}
            </h3>
            {phase1Choice && phase2Choice && (
              <dl className="space-y-2 text-sm">
                <div><dt className="font-semibold">처음 선택</dt><dd>{choiceLabel(phase1Choice)}</dd></div>
                <div><dt className="font-semibold">마지막 선택</dt><dd>{choiceLabel(phase2Choice)}</dd></div>
              </dl>
            )}
            <details className="mt-4 text-sm">
              <summary className="cursor-pointer py-2 underline underline-offset-4">편집 노트와 응답 기록</summary>
              <p className="mt-2 leading-6">{pulse.yesterdayInsight.keyTakeaway}</p>
              <p className="mt-2 leading-6">
                {storedSeconds(phase1TimeMs)===null?'저장된 응답 시간을 확인할 수 없어요.':`처음 고르기까지 ${storedSeconds(phase1TimeMs)}초가 걸렸어요.`} 오늘의 답변은 성향 점수에 반영하지 않습니다. 응답 시간과 선택으로 확신이나 성격을 판단하지 않아요.
              </p>
            </details>
            {relatedDomain && <Link href={`/domain/${relatedDomain.slug}`} className="inline-flex min-h-11 items-center mt-3 text-[14px] text-[#0042AF] underline underline-offset-4">{pulse.domainTitle} 더 살펴보기 →</Link>}
          </div>
        )}
      </section>

      <details ref={questionPicker} className="rounded-2xl border border-[#0042AF]/25 px-4 text-sm">
        <summary className="cursor-pointer py-3 font-semibold">다른 질문 고르기</summary>
        <p className="pb-2 text-[#010D6E]/80">같은 질문에는 다음 날 다시 답할 수 있어요.</p>
        <div className="flex flex-wrap gap-2 pb-4" role="group" aria-label="오늘의 질문 선택">
          {DAILY_PULSE_QUESTIONS.map((q, idx) => (
            <button
              key={q.id}
              type="button"
              onClick={() => handleSwitchQuestion(idx)}
              aria-pressed={questionIdx === idx}
              className={`min-h-11 px-3 rounded-full text-[13px] transition-all ${
                questionIdx === idx
                  ? 'bg-[#0042AF] text-[#FEF1D0] font-semibold'
                  : 'bg-[#FFF9EB] text-[#010D6E] border border-[#0042AF]/30 hover:border-[#0042AF]'
              }`}
            >
              {q.domainTitle}
            </button>
          ))}
        </div>
      </details>
      <Link href="/" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">← 방으로 돌아가기</Link>
    </div>
  );
}

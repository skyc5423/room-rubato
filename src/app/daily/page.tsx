'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {storedSeconds} from '@/lib/result-display';
import { koreanDay, rotatingDailyIndex } from '@/lib/daily-date';
import { recentDailyChoices } from '@/lib/daily-history';
import { ALL_MASTER_DOMAINS, DAILY_PULSE_QUESTIONS } from '@/lib/domains-index';
import { usePersonaStore } from '@/lib/persona-store';
import { SpecimenPlate } from '@/components/SpecimenPlate';
import { GuestAnswerSaveStatus } from '@/components/GuestAnswerSaveStatus';
import { CopyActivityLink } from '@/components/CopyActivityLink';

// Display-only examples: the underlying question IDs, choices and storage stay the same.
const copy: Record<string, { question: string; A: [string, string]; B: [string, string]; context: string; takeaway: string }> = {
  'daily-pulse-1': {
    question: '처음 만나는 사람을 보러 갈 때 어떤 옷을 입을까요?',
    A: ['기본 셔츠와 재킷', '색과 모양이 단정한 옷을 입어요.'],
    B: ['한 가지 포인트가 있는 옷', '평소 좋아하는 색이나 모양을 하나 골라요.'],
    context: '친구가 첫 만남에는 기본 셔츠와 재킷이 더 어울릴 것 같다고 말해요.',
    takeaway: '보여주고 싶은 모습과 내가 편한 옷이 같았나요?',
  },
  'daily-pulse-2': {
    question: '금요일 밤, 두 영화 중 무엇을 틀까요?',
    A: ['연출이 낯선 신작', '새로운 방식으로 이야기를 풀어가는 영화예요.'],
    B: ['따라가기 쉬운 영화', '익숙한 흐름으로 편하게 볼 수 있는 영화예요.'],
    context: '평론가는 신작을 추천하고, 친구는 보기 편한 영화를 권한다고 상상해 보세요.',
    takeaway: '낯선 연출을 보고 싶었나요, 편하게 이야기만 따라가고 싶었나요?',
  },
  'daily-pulse-3': {
    question: '방 한쪽을 바꾼다면 무엇부터 할까요?',
    A: ['물건을 덜어내기', '선반 하나를 비워 벽이 보이게 해요.'],
    B: ['좋아하는 사진 놓기', '자주 보고 싶은 물건을 선반에 놓아요.'],
    context: '함께 사는 사람이 사진을 놓으면 방이 더 따뜻해 보일 것 같다고 말해요.',
    takeaway: '쉬기 편한 자리와 자주 보고 싶은 물건을 나눠 생각해 보세요.',
  },
  'daily-pulse-4': {
    question: '혼자 천천히 먹을 수 있는 저녁에 뭘 고를까요?',
    A: ['지난번에 좋았던 메뉴', '좋아하는 맛을 한 번 더 먹어요.'],
    B: ['아직 안 먹어본 메뉴', '낯선 향이나 식감을 천천히 맛봐요.'],
    context: '친구가 오늘은 먹어보지 않은 메뉴를 권해요.',
    takeaway: '오늘 한 끼에 바랐던 건 익숙함이었나요, 처음 맛보는 재미였나요?',
  },
  'daily-pulse-5': {
    question: '전시장에 20분 남았다면 어떻게 볼까요?',
    A: ['한 작품을 오래 보기', '가까이 갔다가 물러나며 못 본 부분을 찾아요.'],
    B: ['전시장 한 바퀴 돌기', '여러 작품을 보며 서로 닮은 곳을 찾아요.'],
    context: '함께 온 친구가 전시 전체를 둘러보고 싶어 해요.',
    takeaway: '한 점을 오래 보는 재미와 여러 작품의 차이를 보는 재미를 나눠 보세요.',
  },
  'daily-pulse-6': {
    question: '좋아하는 곡을 다시 듣는다면 어느 연주가 좋을까요?',
    A: ['박이 고른 연주', '박을 따라가기 쉬워 편하게 들을 수 있어요.'],
    B: ['강약이 크게 바뀌는 연주', '익숙한 부분도 조금 다르게 들려요.'],
    context: '음악을 잘 아는 지인이 강약과 타이밍이 크게 바뀌는 연주를 권해요.',
    takeaway: '좋은 연주라는 평가와 지금 내가 듣고 싶은 소리가 같았나요?',
  },
  'daily-pulse-7': {
    question: '소설 마지막 장에서 어떤 결말을 만나고 싶나요?',
    A: ['사건이 정리되는 결말', '인물의 선택이 어디로 이어졌는지 알아요.'],
    B: ['답을 열어 두는 결말', '책을 덮고도 다음을 상상할 수 있어요.'],
    context: '독서 모임에서 한 사람이 열린 결말을 더 오래 생각하게 된다고 말해요.',
    takeaway: '기억에 남은 소설의 마지막 장면에서 무엇이 여운을 남겼나요?',
  },
  'daily-pulse-8': {
    question: '여행지에서 오후 세 시간이 비면 어디부터 갈까요?',
    A: ['보고 싶던 곳을 정해 가기', '놓치고 싶지 않은 한 곳에 먼저 가요.'],
    B: ['골목부터 걸어 보기', '눈에 띄는 가게나 길이 있으면 들어가요.'],
    context: '동행은 계획 없이 골목을 걸어 다니고 싶어 해요.',
    takeaway: '놓치고 싶지 않은 한 곳과 비워 두고 싶은 시간을 하나씩 떠올려 보세요.',
  },
};

const dailyQuestionsById = new Map(DAILY_PULSE_QUESTIONS.map(question => [question.id, question]));
const knownDailyIds = new Set(dailyQuestionsById.keys());

export default function DailyPulsePage() {
  const { state, isHydrated, currentUserId, authUser, recordDailyPulseShift } = usePersonaStore();
  const [today, setToday] = useState(() => koreanDay(Date.now()));
  const earlierChoices = useMemo(() => recentDailyChoices(state.dailyShiftLog,today,knownDailyIds), [state.dailyShiftLog,today]);
  const savedToday = useMemo(() => {
    const byId = new Map<string, (typeof state.dailyShiftLog)[number]>();
    for (const entry of state.dailyShiftLog) {
      if (!knownDailyIds.has(entry.pulseId) || koreanDay(entry.timestamp) !== today) continue;
      const previous = byId.get(entry.pulseId);
      if (!previous || Date.parse(entry.timestamp) >= Date.parse(previous.timestamp)) byId.set(entry.pulseId, entry);
    }
    return byId;
  }, [state.dailyShiftLog, today]);
  const latestSaved = [...savedToday.values()].sort((a,b) => Date.parse(b.timestamp) - Date.parse(a.timestamp))[0];
  const latestSavedIndex = latestSaved ? DAILY_PULSE_QUESTIONS.findIndex(question => question.id === latestSaved.pulseId) : -1;
  const [chosenQuestion, setChosenQuestion] = useState<{day:string; index:number}|null>(null);
  const questionIdx = chosenQuestion?.day === today ? chosenQuestion.index : rotatingDailyIndex(today, DAILY_PULSE_QUESTIONS.length);
  const [draftDay, setDraftDay] = useState(today);
  const [draftPhase, setPhase] = useState<'phase1' | 'phase2' | 'done'>('phase1');
  const [draftPhase1Choice, setPhase1Choice] = useState<'A' | 'B' | null>(null);
  const [draftPhase1TimeMs, setPhase1TimeMs] = useState<number>(1500);
  const [draftPhase2Choice, setPhase2Choice] = useState<'A' | 'B' | null>(null);

  const startRef = useRef<number>(Date.now());
  const pulse = DAILY_PULSE_QUESTIONS[questionIdx];
  const editorial = copy[pulse.id];
  const moveFocus = useRef(false);
  const lastChoicePointer = useRef<{x:number; y:number; at:number} | null>(null);
  const stepHeading = useRef<HTMLHeadingElement>(null);
  const questionPicker = useRef<HTMLDetailsElement>(null);
  const choiceLabel = (letter: 'A' | 'B') =>
    editorial?.[letter][0] ?? (letter === 'A' ? pulse.optionA.label : pulse.optionB.label);
  const relatedDomain = ALL_MASTER_DOMAINS.find(domain => domain.id === pulse.domainId);
  useEffect(() => {
    const refreshDay = () => {
      const day = koreanDay(Date.now());
      if (day === today) return;
      if (typeof document !== 'undefined' && document.activeElement?.closest('#daily-exercise')) moveFocus.current = true;
      setToday(day);
    };
    const timer = setInterval(refreshDay, 1000);
    window.addEventListener('focus', refreshDay);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', refreshDay);
    };
  }, [today]);
  // A completed pulse is persisted in the account/guest store, not component state.
  const saved = savedToday.get(pulse.id);
  const draftMatchesDay = draftDay === today;
  const phase = saved ? 'done' : draftMatchesDay ? draftPhase : 'phase1';
  const phase1Choice = saved?.phase1Choice ?? (draftMatchesDay ? draftPhase1Choice : null);
  const phase2Choice = saved?.phase2ChoiceAfterSocialProof ?? (draftMatchesDay ? draftPhase2Choice : null);
  const phase1TimeMs = saved ? saved.phase1ResponseTimeMs : draftPhase1TimeMs;

  useEffect(() => {
    setDraftDay(today);
    setPhase('phase1');
    lastChoicePointer.current = null;
    setPhase1Choice(null);
    setPhase2Choice(null);
    startRef.current = Date.now();
  }, [currentUserId, today]);

  useEffect(() => {
    if (moveFocus.current && stepHeading.current) {
      stepHeading.current.focus();
      moveFocus.current = false;
    }
  }, [phase, questionIdx, today]);

  const pageTitle = <h1 className="font-editorial text-[28px] sm:text-[34px] text-[#010D6E]">오늘의 질문</h1>;
  if (!isHydrated) {
    return <div className="max-w-[980px] mx-auto px-6 pt-6 sm:pt-28 pb-20 space-y-3 sm:space-y-5">
      {pageTitle}
      <p data-requires-js role="status" className="text-sm leading-6">질문을 준비하고 있어요.</p>
      <noscript><p className="text-sm leading-6">오늘의 질문에 답하려면 자바스크립트를 켜 주세요.</p></noscript>
      <Link href="/explore" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">콘텐츠 둘러보기</Link>
    </div>;
  }


  const keepCurrentDay = (answeredAt: number) => {
    const day = koreanDay(answeredAt);
    if (day === today) return true;
    moveFocus.current = true;
    setToday(day);
    return false;
  };

  const handlePhase1Select = (choice: 'A' | 'B') => {
    const answeredAt = Date.now();
    if (!keepCurrentDay(answeredAt)) return;
    const elapsed = Math.max(250, answeredAt - startRef.current);
    moveFocus.current = true;
    setPhase1Choice(choice);
    setPhase1TimeMs(elapsed);
    setPhase('phase2');
  };

  const handlePhase2Select = (finalChoice: 'A' | 'B', event: React.MouseEvent<HTMLButtonElement>) => {
    const answeredAt = Date.now();
    if (!keepCurrentDay(answeredAt) || !phase1Choice || saved) return;
    if (event?.detail > 0) lastChoicePointer.current = {x:event.clientX,y:event.clientY,at:performance.now()};
    moveFocus.current = true;
    setPhase2Choice(finalChoice);
    recordDailyPulseShift({
      pulseId: pulse.id,
      phase1Choice,
      phase1ResponseTimeMs: phase1TimeMs,
      phase2ChoiceAfterSocialProof: finalChoice,
      answeredAt,
    });
    setPhase('done');
  };

  const preventRepeatedPointer = (event: React.MouseEvent<HTMLDivElement>) => {
    const last = lastChoicePointer.current;
    // A second tap can otherwise land on a different control in the newly rendered result.
    // Do not delay a new action elsewhere or intercept keyboard activation.
    if (phase !== 'done' || !last || event.detail === 0 || performance.now() - last.at > 500) return;
    if (Math.hypot(event.clientX-last.x,event.clientY-last.y)>24) return;
    event.preventDefault();
    event.stopPropagation();
  };

  const handleSwitchQuestion = (idx: number) => {
    if (!keepCurrentDay(Date.now()) || idx === questionIdx) return;
    moveFocus.current = true;
    if (questionPicker.current) questionPicker.current.open = false;
    setChosenQuestion({day:today,index:idx});
    setPhase('phase1');
    setPhase1Choice(null);
    setPhase2Choice(null);
    startRef.current = Date.now();
  };

  const didShift =
    phase1Choice && phase2Choice && phase1Choice !== phase2Choice;

  return (
    <div onClickCapture={preventRepeatedPointer} className="max-w-[980px] mx-auto px-6 pt-6 sm:pt-28 pb-20 space-y-3 sm:space-y-5">
      {pageTitle}
      {phase !== 'phase2' && latestSavedIndex >= 0 && latestSavedIndex !== questionIdx && (
        <button type="button" onClick={() => handleSwitchQuestion(latestSavedIndex)}
          className="inline-flex min-h-11 items-center text-sm font-semibold text-[#0042AF] underline underline-offset-4 focus-visible:outline focus-visible:outline-2">
          오늘 남긴 답 보기: {DAILY_PULSE_QUESTIONS[latestSavedIndex].domainTitle}
        </button>
      )}
      <section id="daily-exercise" className="paper-sheet rounded-2xl p-3 sm:rounded-3xl sm:p-7 md:p-10" aria-labelledby="daily-question">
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
                      <SpecimenPlate variant={optKey} domainId={pulse.domainId} questionId={pulse.id} visualTone={choiceLabel(optKey)} />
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
              {editorial?.context ?? pulse.socialProofNudge.nudgePrompt.replace(/^가상의 상황입니다\.\s*/, '')}
            </p>
            <dl className="space-y-1 mb-3 text-sm text-[#010D6E]/80">
              <div><dt className="inline font-semibold">처음 고른 답: </dt><dd className="inline">{choiceLabel(phase1Choice)}</dd></div>
              <div><dt className="inline font-semibold">다른 답: </dt><dd className="inline">{choiceLabel(phase1Choice === 'A' ? 'B' : 'A')}</dd></div>
            </dl>
            <div className="flex flex-col sm:flex-row gap-3">
              <button type="button" onClick={event => handlePhase2Select(phase1Choice,event)}
                className="btn-cream min-h-11 px-5 py-3 text-[14px] justify-center">
                처음 선택 유지하기
              </button>
              <button type="button" onClick={event => handlePhase2Select(phase1Choice === 'A' ? 'B' : 'A',event)}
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
            {draftMatchesDay && draftPhase === 'done' && <GuestAnswerSaveStatus />}
            <details className="mt-4 text-sm">
              <summary className="cursor-pointer py-2 underline underline-offset-4">편집 노트와 응답 기록</summary>
              <p className="mt-2 leading-6">{editorial?.takeaway ?? pulse.yesterdayInsight.keyTakeaway}</p>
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
        <p className="pb-2 text-[#010D6E]/80">한국시간 자정마다 여덟 질문이 돌아가며 열려요. 지금 다른 질문을 골라도 돼요.</p>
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
              {q.domainTitle}{savedToday.has(q.id) ? ' · 답변 완료' : ''}
            </button>
          ))}
        </div>
      </details>
      {earlierChoices.length > 0 && (
        <details className="rounded-2xl border border-[#0042AF]/25 px-4 text-sm">
          <summary className="min-h-11 cursor-pointer py-3 font-semibold focus-visible:outline focus-visible:outline-2">지난 답 보기</summary>
          <p className="pb-2 text-xs leading-6">지난 날짜에 남긴 답을 최근 세 개까지 보여요.</p>
          <ul className="space-y-2 pb-3">
            {earlierChoices.map(({day,pulseId,choice}) => {
              const question = dailyQuestionsById.get(pulseId)!;
              const label = copy[pulseId]?.[choice][0] ?? (choice === 'A' ? question.optionA.label : question.optionB.label);
              return <li key={`${day}:${pulseId}`} className="border-t border-[#0042AF]/15 pt-2">
                <p className="text-xs text-[#0042AF]"><time dateTime={day}>{day}</time> · {question.domainTitle}</p>
                <p className="mt-1 leading-6">마지막에 고른 답: {label}</p>
              </li>;
            })}
          </ul>
        </details>
      )}
      {phase === 'done' && (
        <div className="border-t border-[#0042AF]/20 pt-2"><CopyActivityLink target={{edition:'daily'}} /></div>
      )}
      <Link href="/" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">← 방으로 돌아가기</Link>
    </div>
  );
}

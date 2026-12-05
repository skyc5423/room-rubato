'use client';

import React from 'react';
import Link from 'next/link';
import { SavedRecordInspector } from '@/components/SavedRecordInspector';
import { SurveyResetControl } from '@/components/SurveyResetControl';
import { ALL_MASTER_DOMAINS } from '@/lib/domains-index';
import { usePersonaStore } from '@/lib/persona-store';
import { summarizeRecordedAxes } from '@/lib/result-evidence';

const action = 'inline-flex min-h-11 items-center rounded-xl bg-[#0042AF] px-4 py-2.5 text-sm font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';
const textLink = 'inline-flex min-h-11 items-center text-sm font-semibold text-[#0042AF] underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';

function completedTime(value: unknown) {
  if (typeof value !== 'string') return 0;
  const time = Date.parse(value);
  return Number.isFinite(time) ? time : 0;
}

export default function ResearchPage() {
  const { state, authUser, isHydrated } = usePersonaStore();

  // Use the same per-domain key as the result route. Never guess a type or derive a
  // new result from an unrecognized entry, and never sort or mutate stored records.
  const results = ALL_MASTER_DOMAINS.flatMap((domain) => {
    const record = state.completedDomains[domain.id];
    return record?.domainId === domain.id ? [{
      domain,
      record,
      type: domain.phenotypes.find((item) => item.id === record.matchedPhenotypeId),
    }] : [];
  }).sort((a, b) => completedTime(b.record.completedAt) - completedTime(a.record.completedAt));
  const next = results.length > 0
    ? ALL_MASTER_DOMAINS.find((domain) => !state.completedDomains[domain.id])
    : undefined;
  const hasRecords = Object.keys(state.completedDomains).length > 0 ||
    state.choiceTelemetryLog.length > 0 ||
    state.curationFeedbackLog.length > 0 ||
    state.dailyShiftLog.length > 0;

  return (
    <div className="mx-auto min-h-[100svh] max-w-3xl px-5 pt-6 sm:pt-28 pb-20 text-[#010D6E] sm:px-8">
      <header>
        <h1 className="font-editorial text-3xl leading-tight sm:text-4xl">내 취향 기록</h1>
        {isHydrated && results.length > 0 && (
          <p className="mt-3 max-w-xl text-sm leading-6">
            방에서 끝낸 질문의 결과예요. 각 분야에서 고른 답을 정리한 것으로, 성격 검사나 다른 사람과의 비교는 아니에요.
          </p>
        )}
      </header>

      {!isHydrated ? (
        <p className="mt-5 text-sm leading-6" role="status">저장된 결과를 확인하고 있어요.</p>
      ) : results.length === 0 ? (
        <section className="mt-6 max-w-xl border-t border-[#0042AF]/25 py-6" aria-labelledby="taste-empty">
          <h2 id="taste-empty" className="text-xl font-semibold">
            {Object.keys(state.completedDomains).length ? '표시할 수 있는 결과가 없어요' : '아직 완료한 질문이 없어요'}
          </h2>
          <p className="mt-3 text-sm leading-6">방에서 물건 하나를 골라 보세요. 로그인 없이 시작할 수 있어요.</p>
          <Link href="/#room-stage" className={`${action} mt-4`}>방에서 취향 찾기</Link>
        </section>
      ) : (
        <>
          <section className="mt-7 border-t border-[#0042AF]/25" aria-labelledby="taste-results">
            <h2 id="taste-results" className="mt-5 text-xl font-semibold">분야별 결과</h2>
            <ul className="mt-2 divide-y divide-[#0042AF]/20">
              {results.map(({ domain, record, type }) => (
                <li key={domain.id} className="py-5">
                  <p className="mb-1 text-xs font-semibold text-[#0042AF]">{domain.shortTitle}</p>
                  <h3 className="text-lg font-semibold">{type?.name ?? '저장된 유형 확인 필요'}</h3>
                  <p className="mt-2 max-w-xl text-sm leading-6">{summarizeRecordedAxes(domain.axes, record.axisScores)}</p>
                  <Link href={`/domain/${domain.slug}`} className={`${textLink} mt-1`}>
                    {type ? `${domain.shortTitle} 결과 보기` : `${domain.shortTitle} 저장 기록 보기`}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
          <section className="mt-4 border-t border-[#0042AF]/25 pt-5" aria-labelledby="taste-next">
            <h2 id="taste-next" className="text-lg font-semibold">다음에 해볼 것</h2>
            <p className="mt-2 max-w-xl text-sm leading-6">
              {next ? '아직 답하지 않은 분야예요. 같은 기준이 다른 분야에도 통하는지 살펴보세요.' : '이번에는 직접 빛을 바꾸거나 작품을 비교해 보세요.'}
            </p>
            <Link href={next ? `/domain/${next.slug}` : '/explore'} className={`${textLink} mt-1`}>
              {next ? `${next.shortTitle} 취향 찾기` : '관찰 콘텐츠 둘러보기'}
            </Link>
          </section>
        </>
      )}

      {isHydrated && hasRecords && (
        <details key={authUser?.userUuid ?? 'guest'} className="mt-8 border-t border-[#0042AF]/25 py-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-sm font-semibold text-[#0042AF] underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
            기록 관리
          </summary>
          <div className="mt-2 space-y-4">
            <p className="text-sm leading-6">아래 기록은 본인의 서비스 이용에만 쓰고 연구·개선에는 쓰지 않아요.</p>
            <SavedRecordInspector key={authUser?.userUuid ?? 'guest'} state={state} />
            <SurveyResetControl hasData={hasRecords} className="text-sm text-[#0042AF] underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" />
          </div>
        </details>
      )}
    </div>
  );
}

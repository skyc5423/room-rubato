'use client';

import React from 'react';
import { usePersonaStore } from '@/lib/persona-store';

export function GuestAnswerSaveStatus() {
  const { authUser, guestSavePhase, syncError, retrySync } = usePersonaStore();
  if (authUser) return null;

  return <div className="text-sm leading-6 text-[#010D6E]">
    <p role="status" className="mt-2 empty:mt-0">{guestSavePhase === 'saving'
      ? '이 브라우저에 저장 중이에요. 끝날 때까지 탭을 닫지 마세요.'
      : guestSavePhase === 'saved' ? '이 브라우저에 저장했어요.' : ''}</p>
    {guestSavePhase === 'failed' && syncError && <div className="mt-2">
      <p>아직 저장하지 못했어요. 탭을 닫기 전에 다시 시도해 주세요.</p>
      <button type="button" onClick={retrySync} className="inline-flex min-h-11 items-center underline underline-offset-4 focus-visible:outline focus-visible:outline-2">이 브라우저에 다시 저장</button>
    </div>}
  </div>;
}

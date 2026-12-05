'use client';

import Link from 'next/link';
import { useEffect, useRef, type ReactNode } from 'react';

const corridor = '/observe/corridor-lines';
const markerKey = 'rubatoCorridorRevealV1';
let sawCorridorInThisDocument = false;

function isPlainCorridor() {
  return location.pathname === corridor && !location.search && !location.hash;
}

function setRevealState(value: { keyboard: boolean } | null) {
  const current: unknown = window.history.state;
  if (current !== null && (typeof current !== 'object' || Array.isArray(current))) return;
  const state: Record<string, unknown> = { ...current };
  if (value) state[markerKey] = value;
  else if (Object.hasOwn(state, markerKey)) delete state[markerKey];
  else return;
  // Preserve the rest of this entry, including Next's own state; do not push a URL.
  history.replaceState(state, '');
}

export function CorridorObservationLink({
  children, className, destination = 'lesson',
}: { children: ReactNode; className: string; destination?: 'lesson' | 'explore' }) {
  const onward = useRef<HTMLAnchorElement>(null);
  const keyboard = useRef(false);

  useEffect(() => {
    if (destination !== 'lesson' || !isPlainCorridor()) return;
    const firstMount = !sawCorridorInThisDocument;
    sawCorridorInThisDocument = true;
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    if (firstMount && navigation?.type === 'reload' && navigation.name === location.href) {
      setRevealState(null);
      return;
    }

    function restore() {
      if (!isPlainCorridor()) return;
      const state = window.history.state?.[markerKey] as unknown;
      if (typeof state !== 'object' || !state || !('keyboard' in state) || typeof state.keyboard !== 'boolean') return;
      const details = document.getElementById('corridor-observation-reveal');
      if (!(details instanceof HTMLDetailsElement)) return;
      details.open = true;
      if (state.keyboard && (document.activeElement === document.body || document.activeElement === document.documentElement)) {
        onward.current?.focus();
      }
    }
    restore();
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) restore();
    };
    window.addEventListener('pageshow', onPageShow);
    return () => window.removeEventListener('pageshow', onPageShow);
  }, [destination]);

  return (
    <Link
      ref={onward}
      data-requires-js={destination === 'lesson' ? true : undefined}
      href={destination === 'lesson' ? '/notes?lesson=contrast#lesson-heading' : '/explore#try-content'}
      className={className}
      onClick={(event) => { keyboard.current = event.detail === 0; }}
      onNavigate={() => {
        if (!isPlainCorridor()) return;
        if (destination === 'explore') {
          setRevealState(null);
          return;
        }
        const details = document.getElementById('corridor-observation-reveal');
        setRevealState(details instanceof HTMLDetailsElement && details.open ? { keyboard: keyboard.current } : null);
      }}
    >{children}</Link>
  );
}

'use client';

import { useEffect } from 'react';

const stateKey = 'rubatoExploreBack';
type Position = { href: string; section: string; top: number; hash: string; keyboard: boolean; };

function ownSection(link: HTMLAnchorElement): string {
  const area = link.closest('section[aria-labelledby]');
  return area?.getAttribute('aria-labelledby') ?? '';
}

function expectedTarget(path: string): boolean {
  return /^\/(?:observe|compare)\/[a-z-]+$/.test(path)
    || /^\/notes\?lesson=[a-z-]+$/.test(path) || path === '/daily';
}

// A local browser history entry, not an analytics event or a persistent record.
export function ExploreBackPosition() {
  useEffect(() => {
    const root = document.querySelector('[data-explore]');
    if (!root) return;
    let frame = 0;
    let focusRetry = 0;
    const setPosition = (event: Event) => {
      if (!(event instanceof MouseEvent) || event.button !== 0
        || event.metaKey || event.shiftKey || event.ctrlKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest('a') : null;
      const href = link?.getAttribute('href');
      if (!link || !href || !expectedTarget(href) || link.target && link.target !== '_self') return;
      const top = link.getBoundingClientRect().top;
      if (!Number.isFinite(top)) return;
      const value: Position = { href, section:ownSection(link), top, hash: location.hash, keyboard:event.detail === 0 };
      try { history.replaceState({ ...history.state, [stateKey]:value }, ''); }
      catch { /* Browser history may be unavailable; keep native navigation. */ }
    };
    const restore = () => {
      const value: Partial<Position> | null = history.state?.[stateKey] ?? null;
      if (!value || typeof value.href !== 'string' || !expectedTarget(value.href)
        || value.hash !== location.hash || location.pathname !== '/explore'
        || typeof value.top !== 'number' || !Number.isFinite(value.top)) return;
      const link = Array.from(root.querySelectorAll('a')).find(a => a.getAttribute('href') === value.href && ownSection(a) === value.section);
      if (!link) return;
      const previousGroup = link.closest('details');
      if (previousGroup) previousGroup.open = true;
      cancelAnimationFrame(frame);
      window.clearTimeout(focusRetry);
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          if (!link.isConnected) return;
          const targetTop = Math.max(0, Math.min(value.top!, window.innerHeight - link.offsetHeight));
          window.scrollBy({top:link.getBoundingClientRect().top - targetTop,behavior:'instant'});
          if (value.keyboard) {
            link.focus({preventScroll:true});
            // Navigation can restore body focus after our first frame, notably in WebKit.
            focusRetry = window.setTimeout(() => {
              const current = document.activeElement;
              if (link.isConnected && (current === document.body || current === document.documentElement)) {
                link.focus({preventScroll:true});
              }
            }, 140);
          }
        });
      });
    };
    root.addEventListener('click',setPosition,true);
    window.addEventListener('pageshow',restore);
    restore();
    return () => {
      root.removeEventListener('click',setPosition,true);
      window.removeEventListener('pageshow',restore);
      cancelAnimationFrame(frame);
      window.clearTimeout(focusRetry);
    };
  },[]);
  return null;
}

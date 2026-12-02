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

// Lives in the shared layout so a cached Explore segment cannot miss browser Back.
// This is a single browser history entry, not analytics or a persistent record.
export function ExploreBackPosition() {
  useEffect(() => {
    let restoreTimer = 0;
    let focusRetry = 0;
    const cancel = () => { window.clearTimeout(restoreTimer); window.clearTimeout(focusRetry); };

    const setPosition = (event: Event) => {
      if (location.pathname !== '/explore' || !(event instanceof MouseEvent) || event.button !== 0
        || event.metaKey || event.shiftKey || event.ctrlKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest('a') : null;
      const href = link?.getAttribute('href');
      if (!link?.closest('[data-explore]') || !href || !expectedTarget(href) || link.target && link.target !== '_self') return;
      const top = link.getBoundingClientRect().top;
      if (!Number.isFinite(top)) return;
      const value: Position = { href, section:ownSection(link), top, hash:location.hash, keyboard:event.detail === 0 };
      try { history.replaceState({ ...history.state, [stateKey]:value }, ''); }
      catch { /* Browser history may be unavailable; keep native navigation. */ }
    };

    const restore = () => {
      cancel();
      const value: Partial<Position> | null = history.state?.[stateKey] ?? null;
      if (!value || typeof value.href !== 'string' || !expectedTarget(value.href)
        || value.hash !== location.hash || location.pathname !== '/explore'
        || typeof value.top !== 'number' || !Number.isFinite(value.top)) return;
      const top = value.top;
      const deadline = performance.now() + 1200;
      const attempt = () => {
        if (location.pathname !== '/explore' || value.hash !== location.hash) return;
        const root = document.querySelector('[data-explore]');
        const link = root && Array.from(root.querySelectorAll('a'))
          .find(a => a.getAttribute('href') === value.href && ownSection(a) === value.section);
        if (link?.isConnected) {
          const previousGroup = link.closest('details');
          if (previousGroup) previousGroup.open = true;
        }
        if (!link?.isConnected || !link.getClientRects().length) {
          if (performance.now() < deadline) restoreTimer = window.setTimeout(attempt, 24);
          return;
        }
        const targetTop = Math.max(0, Math.min(top, window.innerHeight - link.offsetHeight));
        window.scrollBy({top:link.getBoundingClientRect().top - targetTop,behavior:'instant'});
        if (value.keyboard) {
          link.focus({preventScroll:true});
          focusRetry = window.setTimeout(() => {
            const current = document.activeElement;
            if (link.isConnected && (current === document.body || current === document.documentElement)) {
              link.focus({preventScroll:true});
            }
          }, 100);
        }
      };
      restoreTimer = window.setTimeout(attempt, 24);
    };

    const afterPopstate = () => {
      cancel();
      // Read after router state settles; a page coming back may have frames paused.
      restoreTimer = window.setTimeout(restore, 0);
    };
    document.addEventListener('click',setPosition,true);
    document.addEventListener('pointerdown',cancel,true);
    document.addEventListener('keydown',cancel,true);
    window.addEventListener('pageshow',restore);
    window.addEventListener('popstate',afterPopstate,true);
    restore();
    return () => {
      document.removeEventListener('click',setPosition,true);
      document.removeEventListener('pointerdown',cancel,true);
      document.removeEventListener('keydown',cancel,true);
      window.removeEventListener('pageshow',restore);
      window.removeEventListener('popstate',afterPopstate,true);
      cancel();
    };
  },[]);
  return null;
}

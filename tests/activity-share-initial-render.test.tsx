import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { CopyActivityLink } from '@/components/CopyActivityLink';

it('keeps normal copy visible and never promises a native share service before capability is known', () => {
  const markup=renderToStaticMarkup(<CopyActivityLink target={{edition:'two-tones'}}/>);
  expect(markup).toContain('체험 링크 복사');
  expect(markup).not.toContain('공유 메뉴 열기');
  expect(markup).toContain('내 답과 메모는 공유되지 않아요.');
});

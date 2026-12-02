import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { CopyActivityLink } from '../src/components/CopyActivityLink';

it('distinguishes sharing the daily entry point from sharing the question currently open', () => {
  const text = renderToStaticMarkup(<CopyActivityLink target={{edition:'daily'}}/>);
  expect(text).toContain('링크를 연 날의 기본 질문');
  expect(text).toContain('고른 질문이나 답은 보내지 않아요.');
  expect(text).not.toContain('공유 메뉴 열기');
});

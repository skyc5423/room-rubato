import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import Explore from '@/app/explore/page';
import { PersonaProvider } from '@/lib/persona-store';

it('says where guest responses remain before introducing the survey', () => {
  const markup=renderToStaticMarkup(<PersonaProvider><Explore /></PersonaProvider>);
  expect(markup).toContain('로그인하지 않으면 완료한 응답은 이 브라우저에 남아요.');
  expect(markup).not.toContain('기기 또는 로그인 계정에 저장됩니다');
});

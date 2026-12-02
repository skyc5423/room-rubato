import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import Ragtime, { metadata } from '@/app/observe/ragtime/page';

it('offers a no-storage sound comparison and publishes the exact optional source links', () => {
  const html = renderToStaticMarkup(<Ragtime />);
  expect(html).toContain('약 2분 · 저장 없음');
  expect(html).toContain('기준 박만 듣기');
  expect(html).toContain('소리 없이 위치 읽기');
  expect(html).toContain('https://www.loc.gov/item/2023864185/');
  expect(html).toContain('https://www.marineband.marines.mil/Audio-Resources/');
  expect(html).toContain('href="/notes?lesson=syncopation"');
  expect(html).not.toMatch(/<(audio|video|iframe|script)\b/i);
  expect(metadata.alternates?.canonical).toBe('https://room-rubato.vercel.app/observe/ragtime');
});

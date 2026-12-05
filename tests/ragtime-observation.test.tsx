import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import Ragtime, { metadata } from '@/app/observe/ragtime/page';

it('offers a no-storage sound comparison and publishes the exact optional source links', () => {
  const html = renderToStaticMarkup(<Ragtime />);
  expect(html).toContain('리듬 두 가지 · 저장 없음');
  expect(html).toContain('기준 박만 듣기');
  expect(html).toContain('소리 없이 위치 비교하기');
  expect(html).toContain('https://www.loc.gov/item/2023864185/');
  expect(html).toContain('https://www.marineband.marines.mil/Audio-Resources/');
  expect(html).toContain('href="/notes?lesson=syncopation"');
  expect(html).not.toMatch(/<(audio|video|iframe|script)\b/i);
  expect(metadata.openGraph).toMatchObject({
    images: [{ url: '/artworks/ragtime-share.jpg', width: 1200, height: 630, alt: expect.stringContaining('박 사이') }],
  });
  expect(metadata.alternates?.canonical).toBe('https://room-rubato.vercel.app/observe/ragtime');
});

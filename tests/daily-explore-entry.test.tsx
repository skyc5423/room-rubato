import React from 'react';
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { PersonaProvider } from '@/lib/persona-store';
import Explore from '@/app/explore/page';
import { metadata } from '@/app/daily/layout';

describe('daily question public entry', () => {
  it('offers the daily question separately from the first experiment and navigation', () => {
    const html = renderToStaticMarkup(<PersonaProvider><Explore /></PersonaProvider>);
    expect(html).toContain('href="/daily"');
    expect(html).toContain('오늘의 질문 답해 보기');
    expect(html.indexOf('명암 바꿔 보기')).toBeLessThan(html.indexOf('오늘의 질문 답해 보기'));
  });
  it('shares a fixed public route rather than a guest answer or a date promise', () => {
    expect(metadata.title).toBe('오늘의 질문 | Room Rubato');
    expect(metadata.alternates?.canonical).toBe('https://room-rubato.vercel.app/daily');
    expect(metadata.openGraph?.url).toBe('https://room-rubato.vercel.app/daily');
  });
});

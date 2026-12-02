import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { StreamListening } from '@/components/StreamListening';

it('does not render inactive playback as clickable and keeps the silent comparison native', () => {
  const text=renderToStaticMarkup(<StreamListening />);
  expect(text).toMatch(/<button[^>]*disabled=""[^>]*>A 듣기<\/button>/);
  expect(text).toMatch(/<button[^>]*disabled=""[^>]*>B 듣기<\/button>/);
  expect(text).toContain('소리를 준비하고 있어요.');
  expect(text).toMatch(/<summary[^>]*>소리 없이 비교하기<\/summary>/);
});

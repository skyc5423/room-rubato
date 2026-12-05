import { describe, expect, it } from 'vitest';
import { publicActivityURL } from './CopyActivityLink';

describe('editorial public links', () => {
  it.each(['two-waves', 'corridor-lines', 'two-tones', 'ragtime', 'sign-order', 'fibre-weave', 'flavor'] as const)(
    'copies the exact public %s article without answers or query state',
    edition => expect(publicActivityURL({edition})).toBe('https://room-rubato.vercel.app/observe/'+edition),
  );
  it('keeps the daily link stable', () => {
    expect(publicActivityURL({edition:'daily'})).toBe('https://room-rubato.vercel.app/daily');
  });
  it('does not let an unknown edition become a redirected URL', () => {
    expect(publicActivityURL({edition:'//example.com'} as never)).toBe('https://room-rubato.vercel.app/explore');
  });
});

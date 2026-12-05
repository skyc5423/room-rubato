import { expect, it } from 'vitest';
import { generateMetadata } from '@/app/notes/page';
import { tasteLessons } from '@/lib/taste-lessons';

it('gives each published guest lesson a specific, canonical link preview', async () => {
  for (const lesson of tasteLessons) {
    const meta = await generateMetadata({searchParams:Promise.resolve({lesson:lesson.id})});
    expect(meta.title).toBe(`${lesson.title} | Room Rubato`);
    expect(meta.alternates?.canonical).toBe(`https://room-rubato.vercel.app/notes?lesson=${lesson.id}`);
    expect(meta.openGraph?.title).toBe(meta.title);
    expect(meta.description).toContain('로그인 없이');
  }
});

it('never reflects an unknown, credential-like, or duplicate parameter in shared metadata', async () => {
  for (const lesson of [undefined,'light&memo=private-qa-value',['light','rhythm']]) {
    const meta = await generateMetadata({searchParams:Promise.resolve({lesson})});
    expect(meta.title).toBe('관찰실 · 취향 노트 | Room Rubato');
    expect(meta.alternates?.canonical).toBe('https://room-rubato.vercel.app/notes');
    expect(JSON.stringify(meta)).not.toContain('private-qa-value');
  }
});

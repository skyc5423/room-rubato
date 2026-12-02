import { expect, it } from 'vitest';
import { generateMetadata, generateStaticParams } from '@/app/domain/[slug]/layout';

it('lists only the twelve valid public categories with their own canonical paths and titles', async () => {
  const params = generateStaticParams();
  expect(params).toHaveLength(12);
  expect(new Set(params.map(p => p.slug)).size).toBe(12);
  const data = await Promise.all(params.map(params => generateMetadata({ params: Promise.resolve(params) })));
  expect(new Set(data.map(m => m.title)).size).toBe(12);
  for (const [idx, meta] of data.entries()) {
    const url = 'https://room-rubato.vercel.app/domain/' + params[idx].slug;
    expect(meta.alternates?.canonical).toBe(url);
    expect(meta.openGraph).toMatchObject({ url, title: meta.title });
  }
});

it('does not give unknown slugs product metadata', async () => {
  await expect(generateMetadata({ params: Promise.resolve({ slug: 'unknown-test-domain' }) })).rejects.toMatchObject({ digest: 'NEXT_HTTP_ERROR_FALLBACK;404' });
});

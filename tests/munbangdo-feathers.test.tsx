import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import Page, { metadata } from '../src/app/observe/munbangdo-feathers/page';
import Explore from '../src/app/explore/page';

vi.mock('@/components/NotebookReturn', () => ({ ExploreNotebookReturn: () => null }));

const canonical = 'https://room-rubato.vercel.app/observe/munbangdo-feathers';

it('provides an optional native reveal, local reference images and a public original', () => {
 const page = renderToStaticMarkup(<Page />);
 expect(page).toMatch(/<details[^>]*><summary[^>]*>병에 꽂힌 것 확인하기<\/summary><p>공작 깃털 세 개예요/);
 expect(page).toContain('met-munbangdo-detail-156109.jpg');
 expect(page).toContain('met-munbangdo-overview-156108.jpg');
 expect(page).toContain('https://www.metmuseum.org/art/collection/search/73134');
 expect(metadata.alternates?.canonical).toBe(canonical);
 expect(metadata.openGraph?.url).toBe(canonical);
 expect(JSON.stringify(metadata.openGraph?.images)).toContain('met-munbangdo-feathers-share.png');
 expect(readFileSync('public/sitemap.xml','utf8').split(canonical)).toHaveLength(2);
});

it('uses one feature link and preserves the previous observation in the archive', () => {
 const explore = renderToStaticMarkup(<Explore />);
 expect(explore.match(/href="\/observe\/munbangdo-feathers"/g)).toHaveLength(1);
 expect(explore).toContain('지난 관찰 02 보기');
 expect(explore).toContain('href="/observe/two-waves"');
});

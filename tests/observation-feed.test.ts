import { expect,it } from 'vitest';
import { GET } from '@/app/observations.xml/route';
it('publishes only five public observations and never implies a publication cadence', async () => {
 const r=GET();
 expect(r.status).toBe(200);
 expect(r.headers.get('content-type')).toBe('application/rss+xml; charset=utf-8');
 const xml=await r.text();
 expect(xml).toContain('<rss version="2.0"');
 expect(xml).toContain('<atom:link href="https://room-rubato.vercel.app/observations.xml" rel="self"');
 const urls=Array.from(xml.matchAll(/<guid[^>]*>([^<]+)<\/guid>/g)).map(m=>m[1]);
 expect(new Set(urls).size).toBe(5);
 expect(urls.every(u=>u.startsWith('https://room-rubato.vercel.app/observe/')&&!u.includes('?'))).toBe(true);
 expect(xml).not.toMatch(/<pubDate>|<lastBuildDate>|<managingEditor>|\/notes|\/account/);
});

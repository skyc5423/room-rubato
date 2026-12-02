import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect,it } from 'vitest';
import SignOrder, { metadata } from '@/app/observe/sign-order/page';
it('only changes the order of the original example sentences and keeps its privacy promise',()=>{
 const html=renderToStaticMarkup(<SignOrder />);
 const sections=[...html.matchAll(/<blockquote[^>]*>(.*?)<\/blockquote>/g)].map(m=>m[1]);
 expect(sections).toHaveLength(2);
 function rows(fragment:string){return [...fragment.matchAll(/<p[^>]*>(.*?)<\/p>/g)].map(m=>m[1]);}
 const a=rows(sections[0]);const b=rows(sections[1]);
 expect(a).toHaveLength(2);
 expect(b).toEqual([...a].reverse());
 expect(html).toContain('고른 답을 묻거나 저장하지 않아요.');
 expect(html).not.toMatch(/<(input|textarea|form)\b/i);
 expect(metadata.alternates?.canonical).toBe('https://room-rubato.vercel.app/observe/sign-order');
 expect(metadata.openGraph).toMatchObject({images:[{url:'/artworks/sign-order-share.jpg',width:1200,height:630}]});
});

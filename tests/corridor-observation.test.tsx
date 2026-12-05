import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {it,expect} from 'vitest';
import Page,{metadata} from '../src/app/observe/corridor-lines/page';

it('uses exactly the same marks before and after the optional reveal',()=>{
 const markup=renderToStaticMarkup(<Page/>);
 expect(markup.match(/data-visual-bar="(?:upper|lower)" x="216" y="(?:101|205)" width="108" height="8"/g)).toHaveLength(4);
 expect(markup.indexOf('복도의 금을 가리고 길이 확인하기')).toBeLessThan(markup.indexOf('두 선은 같은 길이예요'));
 expect(markup).toContain('https://pmc.ncbi.nlm.nih.gov/articles/PMC7297846/');
 expect(metadata.alternates?.canonical).toBe('https://room-rubato.vercel.app/observe/corridor-lines');
 expect(markup).not.toMatch(/<form|autoplay|<input/);
});

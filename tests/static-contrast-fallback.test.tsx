import {renderToStaticMarkup} from 'react-dom/server';
import {it,expect} from 'vitest';
import Corridor from '../src/app/observe/corridor-lines/page';
import Waves from '../src/app/observe/two-waves/page';
import Weave from '../src/app/observe/fibre-weave/page';

it.each([Corridor,Waves,Weave])('keeps the notebook link for JS and provides a native no-save observation without JS', (Page)=>{
 const markup=renderToStaticMarkup(<Page/>);
 const notebookHref = Page===Corridor ? String.raw`/notes\?lesson=contrast#lesson-heading` : String.raw`/notes\?lesson=contrast`;
 expect(markup).toMatch(new RegExp(String.raw`data-requires-js="true"[^>]*(?:href="${notebookHref}"|>(?:(?!</section>)[\s\S])*href="${notebookHref}")`));
 const fallback=markup.match(/<noscript><details[\s\S]*?<\/noscript>/)?.[0]??'';
 expect(fallback).toContain('다음 관찰: 두 배경에서 가운데 색 비교하기');
 expect(fallback.match(/data-contrast-center="(?:left|right)"[^>]*fill="#7e948c"/g)).toHaveLength(2);
 expect(fallback).toMatch(/<summary[^>]*>가운데 두 색 확인하기<\/summary>[\s\S]*가운데 두 사각형은 같은 색이에요/);
 expect(fallback).not.toMatch(/<script|<button|<input|<form/);
 expect(fallback).toContain('답은 저장하지 않아요');
});

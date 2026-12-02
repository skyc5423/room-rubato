import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect,it } from 'vitest';
import Explore from '../src/app/explore/page';
import { PersonaProvider } from '../src/lib/persona-store';
import { CopyActivityLink } from '../src/components/CopyActivityLink';

it('gives the discovery screen and share controls real links without scripts',()=>{
 const explore=renderToStaticMarkup(<PersonaProvider><Explore/></PersonaProvider>);
 const share=renderToStaticMarkup(<CopyActivityLink target={{edition:'corridor-lines'}}/>);
 expect(explore).toMatch(/<noscript>[\s\S]*?그림 한 장부터[\s\S]*?href="\/observe\/corridor-lines"[\s\S]*?<\/noscript>/);
 expect(explore).toContain('data-requires-js="true"');
 expect(share).toMatch(/<noscript><a href="https:\/\/room-rubato\.vercel\.app\/observe\/corridor-lines"/);
 expect(share).toContain('data-requires-js="true"');
});

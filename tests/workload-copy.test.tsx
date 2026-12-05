import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {it,expect} from 'vitest';
import Explore from '../src/app/explore/page';
import Waves from '../src/app/observe/two-waves/page';
import { PersonaProvider } from '../src/lib/persona-store';

it('names the amount of work without inventing a time estimate',()=>{
 const explore=renderToStaticMarkup(<PersonaProvider><Explore/></PersonaProvider>);
 const waves=renderToStaticMarkup(<Waves/>);
 expect(explore).toContain('처음이라면 · 두 번 고르기');
 expect(explore).toContain('작품 두 점 · 저장 없음');
 expect(waves).toContain('그림 두 장 · 저장 없음');
 expect(explore+waves).not.toMatch(/약\s*\d+분/);
});

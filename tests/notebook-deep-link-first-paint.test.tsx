import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { TasteNotebook } from '../src/components/TasteNotebook';

vi.mock('../src/lib/persona-store',()=>({usePersonaStore:()=>({authUser:null,isHydrated:false})}));
vi.mock('next/link',()=>({default:({children,...props}:React.AnchorHTMLAttributes<HTMLAnchorElement>)=><a {...props}>{children}</a>}));

describe('observations first paint',()=>{
  it('renders a known lesson in the server markup without the catalogue or writable controls',()=>{
    const markup=renderToStaticMarkup(<TasteNotebook initialLesson="light"/>);
    expect(markup).toContain('id="lesson-heading"');
    expect(markup).toContain('명암은 형태를 만든다');
    expect(markup).not.toContain('id="notebook-heading"');
    expect(markup).not.toContain('노트 보기 방식');
    expect(markup).toMatch(/<input(?=[^>]*\btype="range")(?=[^>]*\bdisabled="")[^>]*>/);
    expect(markup).toContain('id="notebook-storage"');
  });
  it('does not render an unknown lesson in the server markup',()=>{
    const markup=renderToStaticMarkup(<TasteNotebook initialLesson="not-real"/>);
    expect(markup).toContain('id="notebook-heading"');
    expect(markup).not.toContain('id="lesson-heading"');
  });
});

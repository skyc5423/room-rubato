import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {expect,it,vi} from 'vitest';
import {RoomCanvas} from '../src/components/RoomCanvas';

it('gives the small illustrated room three real, 44-pixel targets with a truthful initial disabled state',()=>{
 const html=renderToStaticMarkup(<RoomCanvas ready={false} completedDomains={{}} hoveredDomainId={null}
  activeDomainId={null} newlyBloomedDomainId={null} onHoverObject={vi.fn()} onSelectObject={vi.fn()}/>);
 const targets=html.match(/<button[^>]*>/g)??[];
 expect(targets).toHaveLength(3);
 for(const target of targets){
  expect(target).toContain(' disabled=""');
  expect(target).toContain('min-h-[44px] min-w-[44px]');
 }
 expect(html).toContain('벽면 액자 · 미술·디자인'); // desktop room keeps the full set
 expect(html).toContain('턴테이블 · 음악');
});

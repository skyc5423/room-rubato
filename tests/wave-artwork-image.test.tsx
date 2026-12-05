import React from 'react';
import {act,create,type ReactTestRenderer} from 'react-test-renderer';
import {it,expect} from 'vitest';
import {WaveArtworkImage} from '../src/components/WaveArtworkImage';

it('keeps the correct museum record available if only one impression fails',()=>{
 const img=(n:string)=><WaveArtworkImage src={'/artworks/met-'+n+'.jpg'} width={600} height={400} alt={'인쇄본 '+n} sourceUrl={'https://www.metmuseum.org/art/collection/search/'+n}/>;
 let view:ReactTestRenderer;
 try{
  act(()=>{view=create(<>{img('45434')}{img('36491')}</>);});
  const first=view!.root.findAllByType('img')[0];
  act(()=>first.props.onError());
  expect(view!.root.findByType('img').props.src).toBe('/artworks/met-36491.jpg');
  expect(view!.root.findByType('a').props.href).toBe('https://www.metmuseum.org/art/collection/search/45434');
  expect(view!.root.findByProps({role:'status'}).children.join('')).toContain('불러오지 못했어요');
 }finally{act(()=>view?.unmount());}
});

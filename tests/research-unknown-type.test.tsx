import React from 'react';
import {act,create,ReactTestRenderer} from 'react-test-renderer';
import {afterEach,expect,it,vi} from 'vitest';
import {ALL_MASTER_DOMAINS} from '../src/lib/domains-index';
const store=vi.hoisted(()=>({state:{completedDomains:{} as Record<number,any>,choiceTelemetryLog:[],curationFeedbackLog:[],dailyShiftLog:[],layer1Vector:{openness:0.5}},authUser:null,isHydrated:true}));
vi.mock('../src/lib/persona-store',()=>({usePersonaStore:()=>store}));
vi.mock('../src/components/SavedRecordInspector',()=>({SavedRecordInspector:()=>null}));
vi.mock('../src/components/SurveyResetControl',()=>({SurveyResetControl:()=>null}));
vi.mock('next/link',()=>({default:({children,href}:any)=><a href={href}>{children}</a>}));
import Page from '../src/app/research/page';

const domain=ALL_MASTER_DOMAINS[0];
function record(phenotype=domain.phenotypes[0].id){
  store.state.completedDomains[domain.id]={domainId:domain.id,matchedPhenotypeId:phenotype,axisScores:{},avgResponseTimeMs:2000};
}
let view:ReactTestRenderer|undefined;
function render(){
  act(()=>{view=create(<Page/>);});
  return view!;
}
afterEach(()=>{
  act(()=>view?.unmount());
  view=undefined;
  store.state.completedDomains={};
  store.isHydrated=true;
});

it('gives a new guest one starting action with no dashboard or reset',()=>{
  const page=render();
  expect(page.root.findAllByType('a').map(a=>a.props.href)).toEqual(['/#room-stage']);
  const json=JSON.stringify(page.toJSON());
  expect(json).toContain('로그인 없이');
  expect(json).not.toMatch(/기록 관리|0 \/ 12|Layer 01|경험 개방성/);
});

it('distinguishes hydration from an empty account',()=>{
  store.isHydrated=false;
  record();
  const page=render();
  expect(page.root.findByProps({role:'status'})).toBeDefined();
  expect(page.root.findAllByType('a')).toHaveLength(0);
  expect(JSON.stringify(page.toJSON())).not.toContain(domain.phenotypes[0].name);
});

it('labels unavailable types and links to their actual records without inventing a result',()=>{
  record('removed-type');
  const before=JSON.stringify(store.state);
  const page=render();
  expect(JSON.stringify(page.toJSON())).toContain('저장된 유형 확인 필요');
  expect(JSON.stringify(page.toJSON())).not.toContain(domain.phenotypes[0].name);
  expect(page.root.findAllByType('a').map(a=>a.props.href)).toContain(`/domain/${domain.slug}`);
  expect(JSON.stringify(store.state)).toBe(before);
});

it('keeps the saved type, gives a named result link and one next action, without displaying raw traits or time',()=>{
  record(domain.phenotypes[1].id);
  const before=JSON.stringify(store.state);
  const page=render();
  const json=JSON.stringify(page.toJSON());
  expect(json).toContain(domain.phenotypes[1].name);
  expect(json).not.toMatch(/저장된 유형 확인 필요|Layer 01|경험 개방성|평균 2\.0초|\+0\.50/);
  expect(page.root.findAllByType('a').map(a=>a.props.href))
    .toEqual([`/domain/${domain.slug}`,`/domain/${ALL_MASTER_DOMAINS[1].slug}`]);
  expect(page.root.findByType('details').props.open).toBeUndefined();
  expect(JSON.stringify(store.state)).toBe(before);
});

it('does not offer an already completed field as new; keeps content reachable when every field is complete',()=>{
  for(const field of ALL_MASTER_DOMAINS){
    store.state.completedDomains[field.id]={domainId:field.id,matchedPhenotypeId:field.phenotypes[0].id,axisScores:{}};
  }
  const links=render().root.findAllByType('a').map(a=>a.props.href);
  expect(links.at(-1)).toBe('/explore');
  expect(links).toHaveLength(ALL_MASTER_DOMAINS.length+1);
});

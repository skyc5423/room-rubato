import React from 'react';
import { act,create,type ReactTestRenderer } from 'react-test-renderer';
import { afterEach,beforeEach,describe,expect,it,vi } from 'vitest';

vi.mock('@/lib/supabase',()=>({supabase:null}));
import { PersonaProvider,usePersonaStore } from '@/lib/persona-store';
import { getDomainBySlug } from '@/lib/domains-index';

const key='room_rubato_guest_state_v4';
let vals:Map<string,string>;
let chain:Promise<unknown>;
let failures:number;
const views:ReactTestRenderer[]=[];
type Store = ReturnType<typeof usePersonaStore>;
const tabs:Store[]=[];
const listeners=new Set<(event:{key:string|null,storageArea?:Storage})=>void>();

function TestTab({idx}:{idx:number}) {tabs[idx]=usePersonaStore();return null;}
function add(idx:number) {
 act(()=>{views.push(create(<PersonaProvider><TestTab idx={idx}/></PersonaProvider>));});
 expect(tabs[idx].isHydrated).toBe(true);
}
async function settle(){await act(async()=>{await chain;await Promise.resolve();});}
function run(idx:number, slug:string) {
 const domain=getDomainBySlug(slug)!;
 act(()=>{tabs[idx].recordQuestionChoice({domain,answers:domain.questions.map(q=>({questionId:q.id,chosenOption:'A',responseTimeMs:700}))});});
}
const persisted=()=>JSON.parse(vals.get(key)??'{}');
beforeEach(()=>{
 vals=new Map(); failures=0;chain=Promise.resolve();listeners.clear();tabs.length=0;
 vi.stubGlobal('window',{
   addEventListener:(type:string, cb:any)=>{if(type==='storage')listeners.add(cb)},
   removeEventListener:(type:string, cb:any)=>{if(type==='storage')listeners.delete(cb)},
 });
 vi.stubGlobal('navigator',{locks:{request:(_key:string,callback:()=>unknown)=>{
  const old=chain;const run=old.then(callback);chain=run.catch(()=>{});return run;
 }}});
 vi.stubGlobal('localStorage',{
  getItem:(k:string)=>vals.get(k)??null,
  removeItem:(k:string)=>vals.delete(k),
  setItem:(k:string,v:string)=>{if(k===key&&failures){failures--;throw Error('simulated quota');}vals.set(k,v)},
 });
});
afterEach(()=>{for(const view of views.splice(0))act(()=>view.unmount());vi.unstubAllGlobals();});

describe('guest tabs preserve independent actions without writing on open',()=>{
 it('rebases an update on current storage and never writes a stale hydrated snapshot',async()=>{
  add(0);add(1);
  expect(vals.has(key)).toBe(false);
  run(0,'fashion');run(1,'music');
  await settle();
  expect(Object.keys(persisted().completedDomains).sort()).toEqual(['1','5']);
  act(()=>{for(const listener of listeners)listener({key});});
  expect(Object.keys(tabs[0].state.completedDomains).sort()).toEqual(['1','5']);
  expect(persisted().choiceTelemetryLog).toHaveLength(20);
 });
 it('keeps a failed local change in memory and merges it with another tab when retried',async()=>{
  add(0);add(1);failures=1;run(0,'fashion');await settle();
  expect(tabs[0].syncError).toContain('다시 시도');
  expect(tabs[0].state.completedDomains[1]).toBeDefined();
  run(1,'music');await settle();
  act(()=>tabs[0].retrySync());await settle();
  expect(Object.keys(persisted().completedDomains).sort()).toEqual(['1','5']);
  expect(tabs[0].syncError).toBeNull();
 });
 it('does not restore an unsaved pre-reset change from a second tab',async()=>{
  add(0);add(1);
  run(1,'music');await settle();
  failures=1;run(0,'fashion');await settle();
  await act(async()=>{expect((await tabs[1].deletePersonaData()).ok).toBe(true);});
  expect(persisted().completedDomains).toEqual({});
  expect(persisted().guestResetId).toBeTypeOf('string');
  act(()=>tabs[0].retrySync());await settle();
  expect(persisted().completedDomains).toEqual({});
  expect(tabs[0].state.completedDomains).toEqual({});
  expect(tabs[0].syncError).toContain('이전 변경은 다시 저장하지 않았어요');
  run(0,'music');await settle();
  expect(Object.keys(persisted().completedDomains)).toEqual(['5']);
 });
 it('uses one first result for the same guest question/day across tabs',async()=>{
  add(0);add(1);
  const entry={pulseId:'daily-pulse-1',phase1Choice:'A' as const,phase1ResponseTimeMs:660,phase2ChoiceAfterSocialProof:'A' as const,answeredAt:Date.UTC(2026,11,2)};
  act(()=>{tabs[0].recordDailyPulseShift(entry);tabs[1].recordDailyPulseShift({...entry,phase2ChoiceAfterSocialProof:'B'});});
  await settle();
  expect(persisted().dailyShiftLog).toHaveLength(1);
  expect(persisted().dailyShiftLog[0].phase2ChoiceAfterSocialProof).toBe('A');
 });
});

it('does not confirm saving while a local write is queued or has failed', async()=>{
 add(0);
 expect(tabs[0].guestSavePhase).toBe('idle');
 failures=1;
 run(0,'fashion');
 expect(tabs[0].guestSavePhase).toBe('saving');
 expect(vals.has(key)).toBe(false);
 await settle();
 expect(tabs[0].guestSavePhase).toBe('failed');
 expect(vals.has(key)).toBe(false);
 act(()=>tabs[0].retrySync());
 expect(tabs[0].guestSavePhase).toBe('saving');
 await settle();
 expect(tabs[0].guestSavePhase).toBe('saved');
 expect(persisted().completedDomains[1]).toBeDefined();
});

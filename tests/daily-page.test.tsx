import React from 'react';
import { act, create } from 'react-test-renderer';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { DAILY_PULSE_QUESTIONS } from '../src/lib/domains-index';

const store = vi.hoisted(() => ({ state: { dailyShiftLog: [] as any[] }, isHydrated: true, currentUserId: 'a', recordDailyPulseShift: vi.fn() }));
vi.mock('../src/lib/persona-store', () => ({ usePersonaStore: () => store }));
vi.mock('../src/components/SpecimenPlate', () => ({ SpecimenPlate: () => null }));
vi.mock('next/link', () => ({ default: ({ children }: any) => <span>{children}</span> }));
import Page from '../src/app/daily/page';

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-12-02T07:00:00Z'));
  store.recordDailyPulseShift.mockClear();
  vi.stubGlobal('window', { addEventListener: vi.fn(), removeEventListener: vi.fn() }); store.state.dailyShiftLog = []; store.isHydrated = true; });
afterEach(()=>{vi.useRealTimers();vi.unstubAllGlobals();});
it('restores completed pulse from persisted state without recording again', () => {
  store.state.dailyShiftLog = [{ timestamp: new Date().toISOString(), pulseId: DAILY_PULSE_QUESTIONS[0].id, phase1Choice: 'A', phase2ChoiceAfterSocialProof: 'B', phase1ResponseTimeMs: 2100 }];
  let view: any;
  act(() => { view = create(<Page />); });
  expect(JSON.stringify(view.toJSON())).toContain('가상 상황을 읽고 선택을 바꾸셨네요');
  expect(JSON.stringify(view.toJSON())).toContain('2.1');
  expect(JSON.stringify(view.toJSON())).toContain('오늘의 답변은 성향 점수에 반영하지 않습니다');
  expect(JSON.stringify(view.toJSON())).toContain('보여주고 싶은 모습과 내가 편한 옷이 같았나요?');
  expect(JSON.stringify(view.toJSON())).toContain('더 살펴보기');
  expect(store.recordDailyPulseShift).not.toHaveBeenCalled();
  act(() => view.unmount());
});
it('does not offer answer controls until hydration completes', () => {
  store.isHydrated = false;
  let view: any;
  act(() => { view = create(<Page />); });
  expect(view.root.findByType('h1').children.join('')).toBe('오늘의 질문');
  expect(view.root.findByProps({role:'status'}).children.join('')).toBe('질문을 준비하고 있어요.');
  expect(view.root.findAllByType('button')).toHaveLength(0);
  act(() => view.unmount());
});

it('offers a new response for a previous-day completion', () => {
  store.state.dailyShiftLog = [{ timestamp: '2020-01-01T12:00:00Z', pulseId: DAILY_PULSE_QUESTIONS[0].id, phase1Choice: 'A', phase2ChoiceAfterSocialProof: 'B', phase1ResponseTimeMs: 2100 }];
  let view: any;
  act(() => { view = create(<Page />); });
  expect(JSON.stringify(view.toJSON())).toContain('이 답변 선택하기');
  act(() => view.unmount());
});
it('keeps yesterday’s answer and rotates the default when an open page crosses Korean midnight', () => {
  vi.setSystemTime(new Date('2026-12-02T14:59:59Z'));
  store.state.dailyShiftLog = [{ timestamp: '2026-12-02T14:00:00Z', pulseId: DAILY_PULSE_QUESTIONS[0].id, phase1Choice: 'A', phase2ChoiceAfterSocialProof: 'B', phase1ResponseTimeMs: 2100 }];
  let view: any;
  try {
    act(() => { view = create(<Page />); });
    expect(JSON.stringify(view.toJSON())).toContain('가상 상황을 읽고 선택을 바꾸셨네요');
    act(() => { vi.advanceTimersByTime(1000); });
    expect(JSON.stringify(view.toJSON())).toContain('이 답변 선택하기');
    expect(JSON.stringify(view.toJSON())).toContain('두 영화 중 무엇을');
    expect(store.state.dailyShiftLog).toHaveLength(1);
    expect(store.recordDailyPulseShift).not.toHaveBeenCalled();
  } finally {
    act(() => view?.unmount());
    vi.useRealTimers();
  }
});

it('switches to each new question accessibly and keeps completed answers separate', () => {
  store.state.dailyShiftLog = [{ timestamp: new Date().toISOString(), pulseId: 'daily-pulse-8', phase1Choice: 'B', phase2ChoiceAfterSocialProof: 'A', phase1ResponseTimeMs: 3200 }];
  let view: any;
  act(() => { view = create(<Page />); });
  const selectors = () => view.root.findAllByProps({ 'aria-pressed': false }).concat(view.root.findAllByProps({ 'aria-pressed': true }));
  expect(selectors()).toHaveLength(8);
  for (let index = 2; index < 8; index++) {
    const button = selectors().find((button: any) => JSON.stringify(button.props.children).includes(DAILY_PULSE_QUESTIONS[index].domainTitle));
    act(() => button.props.onClick());
    expect(JSON.stringify(view.toJSON())).toContain(['방 한쪽','천천히 먹을','전시장','어느 연주','어떤 결말','여행지'][index-2]);
    expect(view.root.findAllByProps({ 'aria-pressed': true })).toHaveLength(1);
  }
  expect(JSON.stringify(view.toJSON())).toContain('3.2');
  expect(JSON.stringify(view.toJSON())).toContain('가상 상황을 읽고 선택을 바꾸셨네요');
  const first = selectors().find((button: any) => JSON.stringify(button.props.children).includes(DAILY_PULSE_QUESTIONS[0].domainTitle));
  act(() => first.props.onClick());
  expect(JSON.stringify(view.toJSON())).toContain('이 답변 선택하기');
  act(() => view.unmount());
});

it.each([null,undefined,'bad',-1000])('never substitutes draft duration for an invalid saved daily time %s',(value)=>{
 store.state.dailyShiftLog=[{timestamp:new Date().toISOString(),pulseId:DAILY_PULSE_QUESTIONS[0].id,phase1Choice:'A',phase2ChoiceAfterSocialProof:'B',phase1ResponseTimeMs:value}];let view:any;
 try{act(()=>{view=create(<Page/>);});expect(JSON.stringify(view.toJSON())).toContain('저장된 응답 시간을 확인할 수 없어요');expect(store.state.dailyShiftLog[0].phase1ResponseTimeMs).toBe(value);expect(store.recordDailyPulseShift).not.toHaveBeenCalled();}finally{act(()=>view?.unmount());}
});
it('preserves an actual saved zero duration',()=>{
 store.state.dailyShiftLog=[{timestamp:new Date().toISOString(),pulseId:DAILY_PULSE_QUESTIONS[0].id,phase1Choice:'A',phase2ChoiceAfterSocialProof:'B',phase1ResponseTimeMs:0}];let view:any;
 try{act(()=>{view=create(<Page/>);});expect(view.root.findAllByType('p').some((p:any)=>p.children.join('').includes('처음 고르기까지 0.0초'))).toBe(true);expect(store.state.dailyShiftLog[0].phase1ResponseTimeMs).toBe(0);}finally{act(()=>view?.unmount());}
});

it('ignores a stale submit that arrives after midnight even before the interval runs', () => {
  vi.setSystemTime(new Date('2026-12-02T14:59:59Z'));
  let view:any;
  try {
    act(()=>{view=create(<Page/>);});
    act(()=>view.root.findByProps({'aria-labelledby':'daily-option-A'}).props.onClick());
    const keep=view.root.findAllByType('button').find((b:any)=>b.children.join('').includes('처음 선택 유지'));
    expect(keep).toBeDefined();
    vi.setSystemTime(new Date('2026-12-02T15:00:00Z'));
    act(()=>keep.props.onClick());
    expect(store.recordDailyPulseShift).not.toHaveBeenCalled();
    expect(JSON.stringify(view.toJSON())).toContain('두 영화 중 무엇을');
  } finally { act(()=>view?.unmount()); }
});

it('blocks only the immediate repeated pointer in a newly shown result', () => {
  let view:any;
  try {
    act(()=>{view=create(<Page/>);});
    act(()=>view.root.findByProps({'aria-labelledby':'daily-option-A'}).props.onClick());
    const keep=view.root.findAllByType('button').find((b:any)=>b.children.join('').includes('처음 선택 유지'));
    act(()=>keep.props.onClick({detail:1,clientX:156,clientY:420}));
    const capture=view.root.findAllByType('div').find((node:any)=>node.props.onClickCapture).props.onClickCapture;
    const fire=(detail:number,clientX:number,clientY:number)=>{
      const preventDefault=vi.fn(),stopPropagation=vi.fn();
      capture({detail,clientX,clientY,preventDefault,stopPropagation});
      return [preventDefault.mock.calls.length,stopPropagation.mock.calls.length];
    };
    expect(fire(1,156,421)).toEqual([1,1]);
    expect(fire(0,156,421)).toEqual([0,0]);
    expect(fire(1,205,421)).toEqual([0,0]);
    act(()=>{vi.advanceTimersByTime(600);});
    expect(fire(1,156,421)).toEqual([0,0]);
  } finally { act(()=>view?.unmount()); }
});

it('makes same-day alternate answers findable without changing the default or recording again', () => {
  const saved = () => ({timestamp:'2026-12-02T06:59:00Z', pulseId:DAILY_PULSE_QUESTIONS[5].id,phase1Choice:'A',phase2ChoiceAfterSocialProof:'B',phase1ResponseTimeMs:1100});
  store.state.dailyShiftLog=[saved()];
  let view:any;
  try {
    act(()=>{view=create(<Page/>);});
    expect(JSON.stringify(view.toJSON())).toContain('처음 만나는 사람');
    const link=view.root.findAllByType('button').find((b:any)=>b.children.join('').startsWith('오늘 남긴 답 보기:'));
    expect(link.children.join('')).toContain(DAILY_PULSE_QUESTIONS[5].domainTitle);
    expect(view.root.findAllByProps({'aria-pressed':false}).filter((b:any)=>JSON.stringify(b.props.children).includes('답변 완료'))).toHaveLength(1);
    act(()=>link.props.onClick());
    expect(JSON.stringify(view.toJSON())).toContain('가상 상황을 읽고 선택을 바꾸셨네요');
    expect(view.root.findAllByType('button').some((b:any)=>b.children.join('').startsWith('오늘 남긴 답 보기:'))).toBe(false);
    expect(store.recordDailyPulseShift).not.toHaveBeenCalled();
  }finally{act(()=>view?.unmount());}
});

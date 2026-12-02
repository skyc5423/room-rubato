import { it,expect } from 'vitest';
import { recentDailyChoices } from '../src/lib/daily-history';
const item=(timestamp:string,pulseId='a',phase2ChoiceAfterSocialProof='A')=>({timestamp,pulseId,phase2ChoiceAfterSocialProof});
it('shows the latest three distinct earlier recorded question-days without extrapolating',()=>{
 const entries=[
   item('2026-12-02T14:59:59Z','a','B'),item('2026-12-02T15:00:00Z'),
   item('2026-12-01T15:01:00Z','a'),item('2026-12-01T15:02:00Z','b'),
   item('2026-12-01T14:59:59Z','a'),item('2026-11-30T00:00:00Z','b'),
   item('2026-12-02T10:00:00Z','unknown'),item('2026-12-02T10:00:00Z','c','C'),
   item('invalid','a'),item('2026-12-03T00:00:00Z')
 ];
 const before=JSON.stringify(entries);
 expect(recentDailyChoices(entries,'2026-12-03',new Set(['a','b','c']))).toEqual([
  {day:'2026-12-02',pulseId:'a',choice:'B'},
  {day:'2026-12-02',pulseId:'b',choice:'A'},
  {day:'2026-12-01',pulseId:'a',choice:'A'}
 ]);
 expect(JSON.stringify(entries)).toBe(before);
});

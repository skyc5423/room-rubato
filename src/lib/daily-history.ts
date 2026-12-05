import { koreanDay } from './daily-date';

type DailyHistoryChoice = {
  timestamp: string;
  pulseId: string;
  phase2ChoiceAfterSocialProof: string;
};

export function recentDailyChoices(entries: readonly DailyHistoryChoice[], today: string, allowedIds: ReadonlySet<string>) {
  const past = entries.flatMap<{day: string; pulseId: string; choice: 'A' | 'B'; at: number}>(entry => {
    if (!entry || !allowedIds.has(entry.pulseId)) return [];
    const choice = entry.phase2ChoiceAfterSocialProof;
    const day = koreanDay(entry.timestamp);
    if (!day || day >= today || (choice !== 'A' && choice !== 'B')) return [];
    return [{day,pulseId:entry.pulseId,choice,at:Date.parse(entry.timestamp)}];
  }).sort((a,b)=>b.at-a.at);
  const seen = new Set<string>();
  return past.filter(({day,pulseId}) => {
    const key = `${day}:${pulseId}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0,3).map(({day,pulseId,choice})=>({day,pulseId,choice}));
}

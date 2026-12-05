import type {DomainAxisDefinition} from './types';

/** Only recorded, valid scores may be described as this person's response summary. */
export function recordedAxisScore(scores: unknown, key: string): number | undefined {
  if (!scores || typeof scores !== 'object') return undefined;
  const value = (scores as Record<string, unknown>)[key];
  return typeof value === 'number' && Number.isFinite(value) && value >= -1 && value <= 1 ? value : undefined;
}

export function summarizeRecordedAxes(axes: DomainAxisDefinition[], scores: unknown): string {
  const recorded = axes.flatMap((axis, index) => {
    const score = recordedAxisScore(scores, axis.axisKey);
    return score === undefined ? [] : [{axis, score, index}];
  });
  if (!recorded.length) return '기록된 점수가 없어 답의 방향을 요약할 수 없어요. 유형 이름만 보고 어떤 답을 골랐는지 알 수는 없어요.';
  const directions = recorded.filter(item => item.score !== 0)
    .sort((a,b) => Math.abs(b.score)-Math.abs(a.score) || a.index-b.index).slice(0,2);
  if (!directions.length) return '기록된 점수는 어느 쪽으로도 기울지 않았어요.';
  const labels = directions.map(({axis,score}) => `‘${score < 0 ? axis.leftLabel : axis.rightLabel}’`);
  return `고른 답을 정리해 보니 ${labels.join(', ')} 쪽이 두드러졌어요. 질문마다 다르게 반영되는 점수를 더한 요약이에요. 모든 답이 그쪽이었다는 뜻은 아니에요.${recorded.length < axes.length ? ' 점수가 없는 항목은 빼고 정리했어요.' : ''}`;
}

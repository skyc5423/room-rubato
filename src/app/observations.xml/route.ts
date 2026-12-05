export const dynamic = 'force-static';

const origin = 'https://room-rubato.vercel.app';
const articles = [
  ['munbangdo-feathers', '꽃병 옆에 꽂힌 것', '책과 그릇이 그려진 문방도에서 작은 꽃병 옆에 꽂힌 것을 찾아보세요.'],
  ['corridor-lines', '복도에 놓인 두 선, 어느 쪽이 길어 보이나요?', '복도 그림 속 윗줄과 아랫줄을 비교하고, 바닥의 금을 가린 그림으로 길이를 확인해 보세요.'],
  ['two-tones', '두 음이 한 줄로 들릴까요?', '소리가 나오는 박은 그대로 두고 가운데 음만 낮춰 들어 보세요. 두 소리를 따로 따라갈 수 있나요?'],
  ['sign-order', '우산 안내문, 무엇을 먼저 쓸까요?', '같은 두 문장을 순서만 바꿔 읽어 보세요. 전시관 입구에 어느 쪽을 붙이고 싶나요?'],
  ['ragtime', '발은 같은 박자, 소리는 다른 자리', '같은 속도의 두 리듬을 들어 보세요. 소리 없이 위치를 비교하는 도식도 있어요.'],
  ['two-waves', '같은 파도, 다른 인상', '호쿠사이의 두 인쇄본을 나란히 보고 후지산 위 하늘의 밝기를 비교해 보세요.'],
  ['flavor', '풍미의 언어', '무엇을 느꼈다는 말과 좋다는 평가를 나눠 보세요. 가상 예문으로 읽어요.'],
  ['fibre-weave', '실크와 새틴은 같은 종류의 말일까요?', '실크는 무엇으로 만들었는지, 새틴은 어떻게 짰는지를 설명하는 말이에요.'],
] as const;

function xml(value: string): string {
  return value.replace(/[&<>"']/g, char =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[char]!
  );
}

export function GET(): Response {
  const entries = articles.map(([slug, title, description]) => {
    const url = `${origin}/observe/${slug}`;
    return `<item><title>${xml(title)}</title><link>${url}</link><guid isPermaLink="true">${url}</guid><description>${xml(description)}</description></item>`;
  }).join('\n');
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>루바토 관찰 소식</title>
<link>${origin}/explore</link>
<description>그림, 리듬, 문장을 직접 비교하는 루바토 관찰 모음이에요.</description>
<language>ko-KR</language>
<atom:link href="${origin}/observations.xml" rel="self" type="application/rss+xml" />
${entries}
</channel>
</rss>
`;
  return new Response(body, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8', 'Cache-Control': 'public, max-age=1800' },
  });
}

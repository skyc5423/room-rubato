import type { Metadata } from 'next';
import { StaticContrastFallback } from '@/components/StaticContrastFallback';
import { CorridorObservationLink } from '@/components/CorridorObservationLink';
import { CopyActivityLink } from '@/components/CopyActivityLink';

const url='https://room-rubato.vercel.app/observe/corridor-lines';
const headline='복도에 놓인 두 선, 어느 쪽이 길어 보이나요?';
const title=`${headline} | Room Rubato`;
const description='복도 그림 속 윗줄과 아랫줄을 비교하고, 바닥의 금을 가린 그림으로 길이를 확인해 보세요.';
const link='inline-flex min-h-11 items-center underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';

export const metadata: Metadata = {
 title,description,alternates:{canonical:url},
 openGraph:{title,description,url,type:'article',siteName:'Room Rubato',locale:'ko_KR',
  images:[{url:'/artworks/corridor-lines-share.jpg',width:1200,height:630,alt:'복도 그림 바닥에 놓인 두 개의 수평선'}]},
};

function CorridorDrawing({check=false}:{check?:boolean}) {
 const label=check
  ? '복도의 금을 가린 그림. 위와 아래의 막대 끝이 같은 세로 안내선에 맞닿아요.'
  : '위로 갈수록 좁아지는 복도 그림 위에 가로 막대 두 개. 하나는 좁아지는 쪽, 다른 하나는 넓어지는 쪽에 있어요.';
 return <svg viewBox="0 0 540 300" role="img" aria-label={label} className="block w-full rounded-lg bg-[#F3E6CB]">
  <rect width="540" height="300" fill="#F3E6CB"/>
  {!check&&<>
   <path d="M58 290 270 8 482 290Z" fill="#FAF3E5"/>
   <path d="M58 290 270 8 482 290" fill="none" stroke="#5B615A" strokeWidth="2.5"/>
   {[95,147,215,278].map(y=>{
    const spread=212*(y-8)/282;
    return <path key={y} d={`M${270-spread} ${y}H${270+spread}`} fill="none" stroke="#847D6B" strokeWidth="1.4"/>;
   })}
  </>}
  {check&&<path d="M216 51v188m108-188v188" fill="none" stroke="#605D51" strokeWidth="2" strokeDasharray="5 4"/>}
  <g fill="#922D22">
   <rect data-visual-bar="upper" x="216" y="101" width="108" height="8"/>
   <rect data-visual-bar="lower" x="216" y="205" width="108" height="8"/>
  </g>
 </svg>;
}

export default function CorridorLinesObservation() {
 return <article className="mx-auto max-w-3xl px-5 pb-16 pt-6 text-[#010D6E] sm:px-8 sm:pt-32">
  <p className="text-xs font-semibold text-[#0042AF]">그림 관찰 · 도식 한 장 · 저장 없음</p>
  <h1 className="mt-1 max-w-2xl font-editorial text-3xl leading-tight sm:text-5xl">{headline}</h1>
  <p className="mt-3 text-sm leading-6 sm:text-base">복도 바닥에 붉은 선을 두 개 그렸어요. 좁은 쪽의 윗줄과 넓은 쪽의 아랫줄을 번갈아 보세요.</p>
  <figure className="mt-4 rounded-2xl border border-[#0042AF]/25 bg-[#FFFDF7] p-3 sm:p-4">
   <CorridorDrawing />
   <figcaption className="mt-2 text-xs leading-5">윗줄과 아랫줄의 끝을 눈으로 짚어 보세요.</figcaption>
  </figure>
  <details id="corridor-observation-reveal" className="mt-3 border-y border-[#0042AF]/25 text-sm leading-6">
   <summary className="min-h-11 cursor-pointer py-3 font-semibold focus-visible:outline focus-visible:outline-2">복도의 금을 가리고 길이 확인하기</summary>
   <p className="mb-3">두 선은 같은 길이예요. 복도의 금을 빼고 끝을 이으면, 같은 세로 안내선에 닿아요.</p>
   <CorridorDrawing check />
   <p className="my-3">주변 선의 배치 때문에 두 막대가 다르게 보일 수 있어요. 처음부터 같아 보였어도 괜찮아요. 이 그림은 시력을 검사하지 않아요.</p>
   <p className="pb-4">폰조 착시를 바탕으로 루바토에서 다시 그렸어요. <a className={link} href="https://pmc.ncbi.nlm.nih.gov/articles/PMC7297846/">같은 길이의 선과 방향을 비교한 연구</a></p>
  </details>
  <CorridorObservationLink className={`${link} mt-4 text-sm`}>다음 관찰: 배경을 바꾸고 색 비교하기 →</CorridorObservationLink>
  <StaticContrastFallback />
  <div className="mt-4"><CopyActivityLink target={{edition:'corridor-lines'}}/></div>
  <CorridorObservationLink destination="explore" className={`${link} mt-4 text-sm`}>다른 관찰 활동 보기</CorridorObservationLink>
 </article>;
}

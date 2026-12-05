import Link from 'next/link';
import { artworkComparisons } from '@/lib/artwork-comparisons';
import { artworkStudies } from '@/lib/artwork-studies';

export const metadata = { title: '두 작품 사이 | Room Rubato', description: '그림 두 점을 놓고 빛과 시선의 단서를 하나씩 비교해 보세요. 가입이나 기록 없이 볼 수 있어요.' };

const returnLink = 'inline-flex min-h-11 items-center text-sm underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';
export default function ComparePage() {
 return <div className="mx-auto max-w-4xl px-5 pb-16 pt-6 sm:pt-32">
  <h1 className="font-editorial text-3xl leading-tight sm:text-5xl">두 작품 사이</h1>
  <p className="mt-3 max-w-xl text-sm leading-6 sm:text-base">무엇부터 비교할까요? 작품 설명은 나중에 펼칠 수 있고, 여기서는 선택이나 기록을 저장하지 않아요.</p>
  <ol className="mt-5 divide-y divide-[#0042AF]/20 border-y border-[#0042AF]/20">
   {artworkComparisons.map((item, index)=>{
    const works=item.workIds.flatMap(id=>artworkStudies.filter(work=>work.id===id));
    return <li className="py-4" key={item.slug}>
     <Link href={`/compare/${item.slug}`} className="grid min-h-11 gap-3 rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 sm:grid-cols-[10rem_1fr] sm:items-center">
      <div aria-hidden="true" className="grid h-16 w-32 grid-cols-2 gap-1 sm:h-20 sm:w-full">
       {works.map(work=><img key={work.id} src={work.image} alt="" width={80} height={80} className="h-full w-full min-w-0 object-contain bg-[#eae6dc]"/>)}
      </div>
      <div>
       <h2 className="font-editorial text-xl leading-tight">{item.title}</h2>
       <p className="mt-1 text-sm leading-6">{item.cue}</p>
       <span className="mt-1 inline-flex min-h-7 items-center text-sm font-semibold text-[#0042AF] underline underline-offset-4">{index===0?'빛과 경계 비교하기':'시선과 구도 비교하기'} →</span>
      </div>
     </Link>
    </li>;
   })}
  </ol>
  <Link href="/explore" className={`${returnLink} mt-3`}>다른 콘텐츠 둘러보기</Link>
 </div>;
}

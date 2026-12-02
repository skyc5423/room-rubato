'use client';

import Link from 'next/link';
export default function ActivityError({reset}:{error:Error&{digest?:string};reset:()=>void}) {
  return <section className="mx-auto max-w-2xl px-5 pb-16 pt-8 text-[#010D6E] sm:pt-32" aria-labelledby="activity-error-title">
    <h1 id="activity-error-title" className="font-editorial text-3xl">페이지를 열지 못했어요</h1>
    <p className="mt-3 text-sm leading-6">한 번 더 열어보고, 계속 안 되면 방에서 다른 활동을 골라보세요.</p>
    <button type="button" onClick={reset} className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-[#0042AF] px-4 text-sm font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">페이지 다시 열기</button>
    <Link href="/" className="mt-3 block w-fit min-h-11 py-3 text-sm underline underline-offset-4 focus-visible:outline focus-visible:outline-2">루바토의 방으로</Link>
  </section>;
}

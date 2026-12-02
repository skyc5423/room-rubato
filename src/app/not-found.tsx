import Link from 'next/link';
export default function NotFound() {
  return <section className="mx-auto max-w-2xl px-5 pb-16 pt-8 text-[#010D6E] sm:pt-32" aria-labelledby="not-found-title">
    <h1 id="not-found-title" className="font-editorial text-3xl">이 페이지를 찾을 수 없어요</h1>
    <p className="mt-3 text-sm leading-6">링크가 바뀌었을 수 있어요. 방에서는 로그인 없이 체험을 시작할 수 있어요.</p>
    <Link href="/" className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-[#0042AF] px-4 text-sm font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">루바토의 방으로 →</Link>
    <Link href="/explore" className="mt-3 block w-fit min-h-11 py-3 text-sm underline underline-offset-4 focus-visible:outline focus-visible:outline-2">콘텐츠 둘러보기</Link>
  </section>;
}

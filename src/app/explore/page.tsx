import type { Metadata } from 'next';
import Link from 'next/link';
import { ExploreNotebookReturn } from '@/components/NotebookReturn';
import { tasteLessons } from '@/lib/taste-lessons';
import { artworkComparisons } from '@/lib/artwork-comparisons';

const title = '콘텐츠 둘러보기 | Room Rubato';
const description = '같은 파도의 두 인쇄본을 비교하고, 빛과 리듬의 차이를 직접 살펴보세요. 로그인 없이 시작할 수 있어요.';
const url = 'https://room-rubato.vercel.app/explore';

export const metadata: Metadata = {
  title, description, alternates: { canonical: url, types: { 'application/rss+xml': '/observations.xml' } },
  openGraph: { title, description, url, type: 'website', locale: 'ko_KR', siteName: 'Room Rubato',
    images: [{ url: '/artworks/met-45434.jpg', width: 600, height: 403, alt: '호쿠사이의 가나가와 해변의 높은 파도 아래' }] },
};
const linkStyle='inline-flex min-h-11 items-center underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4';
const cardStyle='flex min-w-0 flex-col rounded-2xl border border-[#0042AF]/25 bg-[#FFFDF7] p-5 sm:p-6';
// Static, same-document fallback for the native featured link before React hydrates.
const featuredBackFallback = `(() => {
  const link = document.getElementById('rubato-featured-observation');
  const href = '/observe/munbangdo-feathers';
  const section = 'weekly-current-title';
  const key = 'rubatoExploreBack';
  if (!(link instanceof HTMLAnchorElement) || link.getAttribute('href') !== href) return;
  link.addEventListener('click', event => {
    if (location.pathname !== '/explore' || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const top = link.getBoundingClientRect().top;
    if (!Number.isFinite(top)) return;
    try { history.replaceState({...history.state, [key]:{href,section,top,hash:location.hash,keyboard:event.detail === 0}}, ''); }
    catch { /* Leave native navigation intact if the history entry is unavailable. */ }
  });
  window.addEventListener('pageshow', () => {
    const entry = history.state?.[key];
    const active = document.activeElement;
    if (location.pathname === '/explore' && entry?.href === href && entry.section === section &&
        entry.hash === location.hash && entry.keyboard === true && link.isConnected &&
        (active === document.body || active === document.documentElement)) link.focus({preventScroll:true});
  });
})();`;

export default function ExplorePage(){
 return <div data-explore className="mx-auto max-w-6xl px-5 pb-20 pt-5 text-[#010D6E] sm:px-8 sm:pt-36">
  <header className="max-w-3xl">
   <h1 className="font-editorial text-3xl leading-tight sm:text-5xl">콘텐츠 둘러보기</h1>
   <p className="mt-3 max-w-xl text-sm leading-6 sm:text-base">그림을 나란히 보거나, 빛과 색을 직접 바꿔 보세요.</p>
  </header>
  <section data-requires-js aria-labelledby="first-visit-title" className="my-4 rounded-2xl border border-[#0042AF]/25 bg-[#FFFDF7] p-5 sm:p-6">
   <p className="text-sm font-semibold text-[#0042AF]">처음이라면 · 두 번 고르기</p>
   <h2 id="first-visit-title" className="mt-2 text-xl font-semibold">같은 원인데 왜 하나만 입체로 보일까요?</h2>
   <Link href="/notes?lesson=light" className="mt-3 inline-flex min-h-12 items-center justify-center rounded-xl bg-[#0042AF] px-5 py-3 text-sm font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">명암 바꿔 보기 →</Link>
   <p className="mt-3 text-xs leading-6">로그인 없이 시작해요. 보기만 하면 활동 기록은 남지 않아요. 선택과 메모는 기본적으로 이 브라우저에 저장돼요.</p>
  </section>
  <noscript><section className="my-4 rounded-2xl border border-[#0042AF]/25 bg-[#FFFDF7] p-5"><h2 className="text-xl font-semibold">그림 한 장부터</h2><p className="mt-2 text-sm leading-6">두 선 중 어느 쪽이 더 길어 보이나요? 자바스크립트 없이 답을 확인할 수 있어요.</p><Link href="/observe/corridor-lines" className={`${linkStyle} mt-2`}>복도 그림에서 두 선 비교하기 →</Link></section></noscript>
  <ExploreNotebookReturn />
  <section aria-labelledby="weekly-current-title" className="border-y border-[#0042AF]/25 py-4">
   <p className="text-xs font-semibold text-[#0042AF]">관찰 03 · 그림 한 장</p>
   <h2 id="weekly-current-title" className="mt-1 font-editorial text-2xl">꽃병 옆에 꽂힌 것</h2>
   <p className="mt-2 text-sm leading-6">책과 그릇이 그려진 문방도에서 작은 꽃병 옆에 꽂힌 것을 찾아보세요.</p>
   {/* Use a document navigation so WebKit discards the previous route metadata. */}
   <a id="rubato-featured-observation" data-explore-destination href="/observe/munbangdo-feathers" className={`${linkStyle} mt-1`}>문방도 들여다보기 →</a>
   <script dangerouslySetInnerHTML={{__html: featuredBackFallback}} />
  </section>
  <p className="mt-3 text-sm leading-6">
   <Link href="/daily" className={linkStyle}>오늘의 질문 답해 보기 →</Link>
   <span className="ml-2 text-[#4F5270]">먼저 고르고, 다른 관점을 읽어 보세요.</span>
  </p>
  <nav aria-label="콘텐츠 종류" className="my-6 flex flex-wrap gap-x-6 gap-y-2">
   <Link className={linkStyle} href="/explore#compare-content">작품을 나란히</Link><Link className={linkStyle} href="/explore#try-content">직접 바꿔 보기</Link><Link className={linkStyle} href="/explore#read-content">말을 자세히</Link>
  </nav>
  <section id="compare-content" aria-labelledby="compare-title" className="scroll-mt-36 py-7">
   <p className="text-sm text-[#0042AF]">01 · 실제 작품 비교</p><h2 id="compare-title" className="mt-2 text-2xl font-semibold">작품을 나란히</h2>
   <p className="mt-3 max-w-3xl text-sm leading-6">전체와 세부를 번갈아 보고, 설명은 나중에 펼쳐보세요. 비교 감상 화면은 선택과 완료 기록을 저장하지 않습니다.</p>
   <div className="mt-5 grid gap-4 md:grid-cols-2">{artworkComparisons.map((item,index)=><article key={item.slug} className={cardStyle}>
    <p className="text-xs text-[#0042AF]">작품 두 점 · 저장 없음</p><h3 className="mt-3 font-editorial text-xl">{item.title}</h3>
    <p className="my-4 text-sm leading-6">{item.cue}</p><Link data-explore-destination href={`/compare/${item.slug}`} className={`${linkStyle} mt-auto`}>{index===0?'빛과 경계 비교하기':'시선과 구도 비교하기'} →</Link>
   </article>)}</div>
  </section>
  <section id="try-content" aria-labelledby="try-title" className="scroll-mt-36 border-t border-[#0042AF]/25 py-7">
   <p className="text-sm text-[#0042AF]">02 · 듣기와 관찰 활동</p><h2 id="try-title" className="mt-2 text-2xl font-semibold">직접 바꿔 보기</h2>
   <p className="mt-3 max-w-3xl text-sm leading-6">두 소리를 비교하거나, 도식에서 빛과 배열을 바꿔 보세요. 관찰실에서는 선택과 메모를 남길 수 있어요.</p>
   <div className="mt-2 flex flex-wrap gap-x-5">
    <Link href="/observe/ragtime" className={`${linkStyle} text-sm`}>박이 엇갈리는 리듬 듣기 →</Link>
    <Link href="/observe/corridor-lines" className={`${linkStyle} text-sm`}>복도 그림에서 두 선 비교하기 →</Link>
    <Link href="/observe/two-tones" className={`${linkStyle} text-sm`}>두 음을 따로 따라가 보기 →</Link>
   </div>
   <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{tasteLessons.map(lesson=><article key={lesson.id} className={cardStyle}>
    <p className="text-xs text-[#0042AF]">{lesson.category} · 두 번 고르기</p><h3 className="mt-3 text-lg font-semibold">{lesson.title}</h3><p className="my-3 text-sm leading-6">{lesson.subtitle}</p>
    <Link data-explore-destination href={`/notes?lesson=${lesson.id}`} className={`${linkStyle} mt-auto`}>{lesson.term.split(' · ')[0]} 살펴보기 →</Link>
   </article>)}</div>
   <Link href="/notes" className={`${linkStyle} mt-5`}>관찰실에서 내 기록과 이어 보기 →</Link>
  </section>
  <section id="read-content" aria-labelledby="read-title" className="scroll-mt-36 border-t border-[#0042AF]/25 py-7">
   <p className="text-sm text-[#0042AF]">03 · 감각과 소재를 설명하는 말</p><h2 id="read-title" className="mt-2 text-2xl font-semibold">말을 자세히</h2>
   <article className={`${cardStyle} mt-5 max-w-3xl`}><p className="text-xs text-[#0042AF]">안내문 두 장 · 저장 없음</p><h3 className="mt-3 text-xl font-semibold">우산 안내문, 무엇을 먼저 쓸까요?</h3><p className="my-4 text-sm leading-6">비 오는 날 전시관에 붙일 쪽지예요. 같은 두 문장을 순서만 바꿔 읽어 보세요.</p><Link data-explore-destination href="/observe/sign-order" className={linkStyle}>두 안내문 나란히 읽기 →</Link></article>
   <article className={`${cardStyle} mt-5 max-w-3xl`}><p className="text-xs text-[#0042AF]">가상 예문 3개 · 저장 없음</p><h3 className="mt-3 text-xl font-semibold">풍미의 언어</h3><p className="my-4 text-sm leading-6">‘고소하다’, ‘산뜻하다’, ‘알싸하다’. 무엇을 느꼈다는 말인지, 좋다는 평가인지 나누어 읽어보세요. 식품이나 향 제품을 준비할 필요는 없어요.</p><Link data-explore-destination href="/observe/flavor" className={linkStyle}>감각과 평가 나눠 읽기 →</Link></article>
   <article className={`${cardStyle} mt-5 max-w-3xl`}><p className="text-xs text-[#0042AF]">패션 · 섬유와 짜임 · 저장 없음</p><h3 className="mt-3 text-xl font-semibold">실크와 새틴은 같은 종류의 말일까요?</h3><p className="my-4 text-sm leading-6">무엇으로 만들었는지와 어떻게 짰는지를 나눠보세요. 가상 옷감 설명과 직접 만든 도식으로 살펴봅니다. 실제 원단이나 구매는 필요 없어요.</p><Link data-explore-destination href="/observe/fibre-weave" className={linkStyle}>섬유와 짜임 나눠 보기 →</Link></article>
  </section>
  <section className="border-t border-[#0042AF]/25 py-4" aria-labelledby="observe-news">
   <h2 id="observe-news" className="text-lg font-semibold">새 관찰을 놓치지 않으려면</h2>
   <p className="mt-1 max-w-xl text-sm leading-6">아래 주소를 RSS 리더에 추가해 새 관찰을 읽을 수 있어요. 루바토에 가입하거나 이메일을 남길 필요는 없어요.</p>
   <a href="/observations.xml" className={`${linkStyle} mt-1 text-sm`}>관찰 소식 RSS 주소 열기 →</a>
  </section>
  <details className="border-t border-[#0042AF]/25 py-4">
   <summary className="min-h-11 cursor-pointer py-3 font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">지난 관찰 02 보기</summary>
   <section aria-labelledby="weekly-waves-title" className="border-t border-[#0042AF]/25 py-4">
   <p className="text-xs font-semibold text-[#0042AF]">지난 관찰 02 · 12월 2일 · 그림 두 장</p>
   <h2 id="weekly-waves-title" className="mt-1 font-editorial text-2xl">같은 파도, 다른 인상</h2>
   <p className="mt-2 text-sm leading-6">호쿠사이의 두 인쇄본을 보세요. 후지산 위 하늘은 어느 쪽이 더 밝나요?</p>
   <Link data-explore-destination href="/observe/two-waves" className={`${linkStyle} mt-1`}>파도 그림 두 장 비교하기 →</Link>
   </section>
  </details>
  <details className="border-t border-[#0042AF]/25 py-4">
   <summary className="min-h-11 cursor-pointer py-3 font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">지난 관찰 01 보기</summary>
  <section aria-labelledby="weekly-observation-title" className="border-t border-[#0042AF]/25 py-7">
   <p className="text-sm text-[#0042AF]">지난 관찰 01 · 세 가지를 천천히</p>
   <h2 id="weekly-observation-title" className="mt-2 text-xl font-semibold">‘좋다’고 말하기 전, 하나만 나눠 보기</h2>
   <p className="mt-3 max-w-3xl text-sm leading-7">옷의 재료와 짜임, 맛의 감각과 평가, 그림의 또렷한 경계와 흐려지는 경계. 익숙한 말 하나를 나눠보세요. 로그인이나 준비물 없이, 한 번에 하나만 살펴봐도 괜찮아요.</p>
   <ol className="mt-4 grid gap-4 md:grid-cols-3">
    <li className="min-w-0"><h3 className="text-sm font-semibold">1. 이름을 나누기</h3><Link href="/observe/fibre-weave" className={`${linkStyle} mt-1`}>섬유와 짜임 나눠 보기 →</Link><p className="mt-1 text-sm leading-6">가상 설명에서 바뀐 것이 재료인지 짜임인지 살펴보세요.</p></li>
    <li className="min-w-0"><h3 className="text-sm font-semibold">2. 느낌을 나누기</h3><Link href="/observe/flavor" className={`${linkStyle} mt-1`}>맛을 묘사하는 말 나눠 보기 →</Link><p className="mt-1 text-sm leading-6">느껴지는 감각과 그 느낌을 좋아하는지를 따로 짚어보세요.</p></li>
    <li className="min-w-0"><h3 className="text-sm font-semibold">3. 눈길을 나누기</h3><Link href="/compare/light-and-edges" className={`${linkStyle} mt-1`}>빛이 만드는 경계 보기 →</Link><p className="mt-1 text-sm leading-6">각 그림 안에서 또렷한 가장자리와 주변에 이어지는 곳을 찾아보세요.</p></li>
   </ol>
   <p className="mt-4 max-w-3xl text-xs leading-6">이 세 화면은 선택이나 완료 기록을 저장하지 않아요. 다음에 돌아오고 싶다면 이 페이지를 브라우저에 북마크해 두세요. 다시 볼 때는 첫 옷감 설명에서 ‘설명에 없는 정보는 무엇일까?’를 찾아봐도 좋아요.</p>
  </section>
  </details>
  <section aria-labelledby="survey-door-title" className="border-t border-[#0042AF]/25 py-7"><h2 id="survey-door-title" className="text-xl font-semibold">내 선택부터 살펴보고 싶다면</h2><p className="mt-3 max-w-3xl text-sm leading-6">방의 물건에서 12개 분야의 질문을 열 수 있어요. 로그인하지 않으면 완료한 응답은 이 브라우저에 남아요. 결과는 답변을 요약한 것이며 심리 검사나 진단이 아니에요.</p><div className="mt-3 flex flex-wrap gap-x-6"><Link href="/#room-stage" className={linkStyle}>방에서 분야 고르기 →</Link><Link href="/#threads-spread" className={linkStyle}>분야 사이의 취향 연결 보기 →</Link></div></section>
  <aside className="mt-4 rounded-2xl border border-[#0042AF]/25 p-5 text-sm leading-6"><p>마음에 드는 활동 하나만 골라도 충분해요.</p><Link className={`${linkStyle} mt-2`} href="/privacy">기록의 저장·삭제 범위 확인하기 →</Link></aside>
 </div>;
}

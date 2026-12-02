import type { Metadata } from 'next';
import Link from 'next/link';
import { CopyActivityLink } from '@/components/CopyActivityLink';

const url = 'https://room-rubato.vercel.app/observe/sign-order';
const title = '우산 안내문, 무엇을 먼저 쓸까요? | Room Rubato';
const description = '같은 두 문장을 순서만 바꿔 읽어 보세요. 비 오는 날 전시관 입구에 어느 쪽을 붙이고 싶나요?';
const lines = [
  '젖은 우산은 문 옆 통에 넣어 주세요.',
  '바닥이 미끄러울 수 있어요.',
] as const;
const orders = [[0, 1], [1, 0]] as const;
const quietLink = 'inline-flex min-h-11 items-center underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';

export const metadata: Metadata = {
  title, description, alternates: { canonical: url },
  openGraph: {
    title, description, url, type: 'article', locale: 'ko_KR', siteName: 'Room Rubato',
    images: [{
      url: '/artworks/sign-order-share.jpg', width: 1200, height: 630,
      alt: 'A 안내문은 젖은 우산을 통에 넣으라는 말부터, B 안내문은 바닥이 미끄럽다는 말부터 시작합니다.',
    }],
  },
};

export default function SignOrderObservation() {
  return <article className="mx-auto max-w-3xl px-5 pb-16 pt-6 text-[#010D6E] sm:px-8 sm:pt-32">
    <p className="text-xs font-semibold text-[#0042AF]">문장 관찰 · 가상 안내문 두 장 · 저장 없음</p>
    <h1 className="mt-1 font-editorial text-3xl leading-tight sm:text-5xl">우산 안내문, 무엇을 먼저 쓸까요?</h1>
    <p className="mt-3 text-sm leading-6 sm:text-base">비가 오는 날, 작은 전시관 입구에 붙일 쪽지를 골라 보세요. 처음 들어오는 사람에게 무엇을 먼저 보여주고 싶나요?</p>
    <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-5">
      {orders.map((order, index) =>
        <figure key={index} className="min-w-0 rounded-xl border border-[#0042AF]/25 bg-[#FFFDF7] p-3 sm:p-5">
          <figcaption className="text-sm font-semibold">{index === 0 ? 'A' : 'B'} 안내문</figcaption>
          <blockquote className="mt-3 text-sm leading-relaxed sm:text-base">
            {order.map(item => <p key={item} className="my-2 break-words">{lines[item]}</p>)}
          </blockquote>
        </figure>
      )}
    </div>
    <details className="mt-4 border-y border-[#0042AF]/25 text-sm leading-6">
      <summary className="min-h-11 cursor-pointer py-3 font-semibold focus-visible:outline focus-visible:outline-2">두 문장의 순서 읽기</summary>
      <p className="mt-1">A는 할 일을, B는 이유를 먼저 말해요. 우산과 통, 미끄러운 바닥은 두 안내문에서 같아요.</p>
      <p className="pb-4 pt-2">입구를 급히 지나가는 사람이라면 A를 먼저 보여주고 싶어요. 바닥이 왜 위험한지부터 알려야 하는 자리라면 B가 더 어울릴 수 있고요. 같은 문장이라도 상황에 따라 먼저 읽히길 바라는 대목이 달라져요.</p>
    </details>
    <p className="mt-4 text-xs leading-6">직접 쓴 가상 안내문이에요. 고른 답을 묻거나 저장하지 않아요.</p>
    <Link href="/observe/flavor" className={`${quietLink} mt-2 text-sm`}>다음 읽기: 감각과 평가 나눠 읽기 →</Link>
    <div className="mt-4"><CopyActivityLink target={{ edition: 'sign-order' }} /></div>
    <Link href="/explore#read-content" className={`${quietLink} mt-4 text-sm`}>말을 자세히, 다른 활동 보기</Link>
  </article>;
}

'use client';

import {useEffect,useRef,useState} from 'react';
const shareableLessons = new Set(['light','rhythm','space','contrast','context','complexity','perspective','syncopation']);

const shareableComparisons = new Set(['light-and-edges','gaze-and-frame']);
const editorialPaths = {
  'munbangdo-feathers': '/observe/munbangdo-feathers',
  'two-waves': '/observe/two-waves',
  'corridor-lines': '/observe/corridor-lines',
  'two-tones': '/observe/two-tones',
  ragtime: '/observe/ragtime',
  daily: '/daily',
  'sign-order': '/observe/sign-order',
  'fibre-weave': '/observe/fibre-weave',
  flavor: '/observe/flavor',
} as const;
type Target = {lesson: string} | {comparison: string} | {edition:keyof typeof editorialPaths};
export function publicActivityURL(target:Target) {
  const base='https://room-rubato.vercel.app';
  if('comparison' in target) return shareableComparisons.has(target.comparison) ? base+'/compare/'+target.comparison : base+'/compare';
  if('edition' in target) return base+(Object.hasOwn(editorialPaths,target.edition) ? editorialPaths[target.edition] : '/explore');
  if(!shareableLessons.has(target.lesson))return base+'/notes';
  return base+'/notes?'+new URLSearchParams({lesson:target.lesson}).toString();
}

export function CopyActivityLink({target}:{target:Target}) {
  const [status,setStatus]=useState<'idle'|'copied'|'manual'|'share-manual'>('idle');
  const [canShare,setCanShare]=useState(false);
  const pendingShare=useRef(false);
  const url=publicActivityURL(target);
  const action='inline-flex min-h-11 items-center text-sm font-semibold text-[#0042AF] underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';
  useEffect(()=>{
    const data={url};
    try {setCanShare(typeof navigator.share==='function' && (typeof navigator.canShare!=='function' || navigator.canShare(data)));}
    catch {setCanShare(false);}
  },[url]);
  async function copy() {
    try { await navigator.clipboard.writeText(url);setStatus('copied'); }
    catch {setStatus('manual');}
  }
  async function share() {
    if(!canShare||pendingShare.current)return;
    pendingShare.current=true;
    setStatus('idle');
    try {await navigator.share({url});}
    catch(error) {
      if(!(error instanceof DOMException && error.name==='AbortError'))setStatus('share-manual');
    } finally {pendingShare.current=false;}
  }
  return <div className="text-sm">
    <div data-requires-js className="flex flex-wrap gap-x-4">
    <button type="button" onClick={copy} className={action}>{'edition' in target && target.edition === 'daily' ? '오늘의 질문 링크 복사' : 'comparison' in target ? '작품 비교 링크 복사' : '체험 링크 복사'}</button>
      {canShare&&<button type="button" className={action} onClick={()=>void share()}>공유 메뉴 열기</button>}
    </div>
    <noscript><a href={url} className={action}>공개 체험 주소 열기</a></noscript>
    <p className="text-xs leading-5">{'edition' in target && target.edition === 'daily' ? '받는 사람에게 링크를 연 날의 기본 질문이 보여요. 고른 질문이나 답은 보내지 않아요.' : 'comparison' in target ? '작품 두 점을 보는 주소만 보내요.' : '내 답과 메모는 공유되지 않아요.'}</p>
    <p role="status" className="mt-1 text-xs leading-5">{status==='copied'?'링크를 복사했어요.':status==='manual'?'자동으로 복사하지 못했어요. 아래 주소를 직접 복사해 주세요.':status==='share-manual'?'공유 메뉴를 열지 못했어요. 아래 주소를 직접 복사해 주세요.':''}</p>
    {(status==='manual'||status==='share-manual')&&<input aria-label="공개 체험 주소" className="mt-1 min-h-11 w-full rounded-lg border border-[#0042AF]/35 bg-white px-2 text-xs" readOnly value={url} onFocus={e=>e.currentTarget.select()}/>}
  </div>;
}

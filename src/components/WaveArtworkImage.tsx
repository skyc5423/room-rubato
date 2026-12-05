'use client';

import React,{useEffect,useRef,useState} from 'react';

export function WaveArtworkImage({src,width,height,alt,sourceUrl}:{src:string;width:number;height:number;alt:string;sourceUrl:string}) {
  const image = useRef<HTMLImageElement>(null);
  const [failed,setFailed] = useState(false);
  useEffect(()=>{
    if(image.current?.complete && image.current.naturalWidth === 0) setFailed(true);
  },[]);
  return <>
    {!failed && <img src={src} ref={image} width={width} height={height} alt={alt} onError={()=>setFailed(true)}
      className="block h-auto w-full border border-[#0042AF]/20" />}
    {failed && <div className="rounded-lg border border-[#0042AF]/20 bg-[#FFFDF7] p-2 text-xs leading-5 sm:p-4 sm:text-sm">
      <p role="status">이미지를 불러오지 못했어요.</p>
      <a href={sourceUrl} target="_blank" rel="noopener noreferrer"
        className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4 focus-visible:outline focus-visible:outline-2">
        미술관에서 이 판 열기 ↗<span className="sr-only"> 새 탭</span>
      </a>
    </div>}
  </>;
}

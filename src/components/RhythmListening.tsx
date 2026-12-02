'use client';
import { useEffect, useRef, useState } from 'react';
import { RHYTHM_PATTERN_STEPS, RHYTHM_PULSE_STEPS, RHYTHM_STEP_COUNT, RHYTHM_STEP_SECONDS, RHYTHM_REPEATS, RHYTHM_PLAYBACK_MS, RHYTHM_NO_SOUND_READING, type RhythmPlayback } from '@/lib/rhythm-patterns';

export function RhythmListening() {
  const context = useRef<AudioContext|null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>|null>(null);
  const generation = useRef(0);
  const cancelResume = useRef<(() => void) | null>(null);
  const [playing,setPlaying]=useState<RhythmPlayback|null>(null);
  const [error,setError]=useState('');
  const [ready,setReady]=useState(false);
  const [starting, setStarting] = useState(false);
  function release() {
    generation.current++;
    if(timer.current) clearTimeout(timer.current);
    timer.current=null;
    cancelResume.current?.();
    cancelResume.current=null;
    const audio=context.current;context.current=null;
    // Detach before closing: pending resume callbacks must not own this player.
    if(audio) {try {void audio.close().catch(()=>{});} catch { /* Already unavailable. */ }}
  }
  function stop() {release();setPlaying(null);setStarting(false);}
  useEffect(()=>{
    setReady(true);
    const onHide = () => { stop(); setError(''); };
    window.addEventListener('pagehide', onHide);
    return () => { window.removeEventListener('pagehide', onHide); release(); };
  },[]);
  async function play(pattern:RhythmPlayback) {
    if(!ready)return;
    stop();setError('');
    const request=generation.current;
    setPlaying(pattern); // Stop remains available while the browser resumes audio.
    setStarting(true);
    let clearResume: (() => void) | undefined;
    try {
      const audio=new AudioContext();context.current=audio;
      const interrupted = new Promise<void>((resolve,reject)=>{
        const guard = setTimeout(()=>reject(new Error('audio resume timeout')),1800);
        clearResume = () => { clearTimeout(guard); resolve(); };
        cancelResume.current = clearResume;
      });
      await Promise.race([interrupted, audio.resume()]);
      if(generation.current!==request || context.current!==audio) return;
      if(audio.state!=='running') throw new Error('audio did not start');
      const patternSteps=pattern==='pulse'?[]:RHYTHM_PATTERN_STEPS[pattern];
      const start=audio.currentTime+0.06;
      for(let repeat=0;repeat<RHYTHM_REPEATS;repeat++) for(let i=0;i<RHYTHM_STEP_COUNT;i++) {
        const time=start+(repeat*RHYTHM_STEP_COUNT+i)*RHYTHM_STEP_SECONDS;
        if(RHYTHM_PULSE_STEPS.includes(i)) tone(audio,time,160,0.035);
        if(patternSteps.includes(i)) tone(audio,time,660,0.07);
      }
      setStarting(false);timer.current=setTimeout(()=>{if(context.current===audio)stop();},RHYTHM_PLAYBACK_MS);
    } catch {if(generation.current!==request)return;stop();setError('이 브라우저에서 소리를 재생하지 못했어요. 도식의 점 위치로 비교할 수 있어요.');}
    finally { clearResume?.(); if(cancelResume.current===clearResume)cancelResume.current=null; }
  }
  function tone(audio:AudioContext,time:number,hz:number,volume:number) {
    const oscillator=audio.createOscillator();const gain=audio.createGain();oscillator.type='sine';oscillator.frequency.value=hz;gain.gain.setValueAtTime(volume,time);gain.gain.exponentialRampToValueAtTime(0.001,time+0.09);oscillator.connect(gain);gain.connect(audio.destination);oscillator.start(time);oscillator.stop(time+0.1);
  }
  const diagramX = (step: number) => 64 + step * 20;
  return <div className="mt-4 rounded-xl border border-[#0042AF]/20 bg-white p-4">
    <h2 className="font-semibold">박과 패턴을 나눠 듣기</h2>
    <p data-requires-js className="mt-2 text-sm leading-6">볼륨을 낮추고 A와 B를 약 5초씩 들어 보세요. 낮은 소리는 기준 박이에요.</p>
    <div data-requires-js className="mt-3 flex flex-wrap gap-2">
      <button type="button" disabled={!ready} onClick={()=>void play('pulse')} className="min-h-11 rounded-xl border border-[#0042AF]/30 px-4 text-sm disabled:opacity-55" aria-pressed={playing==='pulse'}>기준 박만 듣기</button>
      {(['a','b'] as const).map(p=><button type="button" key={p} disabled={!ready} onClick={()=>void play(p)} className="min-h-11 rounded-xl bg-[#0042AF] px-4 text-sm text-white disabled:opacity-55" aria-pressed={playing===p}>{p.toUpperCase()} 듣기</button>)}
      <button type="button" onClick={stop} disabled={!playing} className="min-h-11 rounded-xl border border-[#0042AF]/30 px-4 text-sm disabled:opacity-40">정지</button>
    </div>
    <p data-requires-js role="status" className="mt-2 text-xs">{!ready?'소리를 준비하고 있어요.':error|| (starting?'소리를 준비하고 있어요.':playing?`${playing==='pulse'?'기준 박':playing.toUpperCase()} 재생 중`:'직접 만든 합성음입니다. 음원이나 음성은 수집하지 않습니다.')}</p>
    <noscript><p className="mt-2 text-sm leading-6">소리를 재생하려면 자바스크립트가 필요해요. 아래 도식은 바로 비교할 수 있어요.</p></noscript>
    <p className="mt-3 text-xs leading-5">기준 박은 비교를 돕는 소리이며 세 번째 선택지가 아닙니다. 듣기 동작은 기록에 저장하지 않아요.</p>
    <details className="mt-3 text-sm leading-6">
      <summary className="min-h-11 cursor-pointer underline underline-offset-4">소리 없이 위치 비교하기</summary>
      <svg aria-hidden="true" focusable="false" viewBox="0 0 396 118" className="mb-2 block h-auto w-full max-w-[520px] rounded-md bg-[#FEF1D0]/60">
        {Array.from({length: RHYTHM_STEP_COUNT}, (_, step) =>
          <line key={step} x1={diagramX(step)} x2={diagramX(step)} y1={18} y2={100} stroke="#010D6E"
            strokeOpacity={RHYTHM_PULSE_STEPS.includes(step) ? .6 : .17}
            strokeWidth={RHYTHM_PULSE_STEPS.includes(step) ? 1.5 : 1} />
        )}
        {(['a', 'b'] as const).map((pattern, row) => {
          const y = 38 + row * 43;
          return <g key={pattern}>
            <text x={20} y={y + 5} fontSize={17} fontWeight={700} fill="#010D6E">{pattern.toUpperCase()}</text>
            <line x1={53} x2={376} y1={y} y2={y} stroke="#010D6E" strokeOpacity={.32} />
            {RHYTHM_PATTERN_STEPS[pattern].map(step =>
              <circle key={step} cx={diagramX(step)} cy={y} r={5.5} fill="#0042AF" />
            )}
          </g>;
        })}
      </svg>
      <p className="mb-2">굵은 선 네 개가 박이고, 점은 높은 소리가 나는 자리예요.</p>
      <p>{RHYTHM_NO_SOUND_READING}</p>
      <p className="mt-2">A와 B는 같은 속도예요. 네 박마다 높은 소리가 4번 나고, 높은 소리의 위치만 달라요.</p>
    </details>
  </div>;
}

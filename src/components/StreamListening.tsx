'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { STREAM_GAIN, STREAM_PLAY_SECONDS, streamSounds, type StreamPattern } from '@/lib/stream-patterns';

const label = { close: 'A', far: 'B' } as const;
const buttonClass = 'min-h-11 rounded-lg border border-[#0042AF]/30 px-3 py-2 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';

export function StreamListening() {
  const context = useRef<AudioContext | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const generation = useRef(0);
  const [playing, setPlaying] = useState<StreamPattern | null>(null);
  const [status, setStatus] = useState('');
  const [ready, setReady] = useState(false);
  const release = useCallback(() => {
    generation.current++;
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
    const audio = context.current;
    context.current = null;
    if (audio && audio.state !== 'closed') void audio.close().catch(() => {});
  }, []);

  useEffect(() => {
    setReady(true);
    const onHide = () => {
      release();
      setPlaying(null);
      setStatus('');
    };
    window.addEventListener('pagehide', onHide);
    return () => { window.removeEventListener('pagehide', onHide); release(); };
  }, [release]);

  function stop(message: string) {
    release();
    setPlaying(null);
    setStatus(message);
  }

  async function play(pattern: StreamPattern) {
    if (!ready) return;
    release();
    setPlaying(pattern);
    setStatus(`${label[pattern]} 소리를 준비하고 있어요.`);
    const request = generation.current;
    let startGuard: ReturnType<typeof setTimeout> | undefined;
    try {
      const audio = new AudioContext();
      context.current = audio;
      await Promise.race([
        audio.resume(),
        new Promise<never>((_, reject) => { startGuard = setTimeout(() => reject(new Error('audio resume timeout')), 1800); }),
      ]);
      if (generation.current !== request || context.current !== audio) return;
      if (audio.state !== 'running') throw new Error('audio not running');
      const start = audio.currentTime + 0.045;
      for (const sound of streamSounds(pattern)) {
        const t = start + sound.start;
        const source = audio.createOscillator();
        const level = audio.createGain();
        source.type = 'sine';
        source.frequency.value = sound.hz;
        level.gain.setValueAtTime(0, t);
        level.gain.linearRampToValueAtTime(STREAM_GAIN, t + 0.009);
        level.gain.setValueAtTime(STREAM_GAIN, t + sound.duration - 0.018);
        level.gain.linearRampToValueAtTime(0, t + sound.duration);
        source.connect(level);
        level.connect(audio.destination);
        source.start(t);
        source.stop(t + sound.duration);
      }
      setStatus(`${label[pattern]} 재생 중`);
      timer.current = setTimeout(() => {
        if (context.current === audio) stop(`${label[pattern]} 재생이 끝났어요.`);
      }, STREAM_PLAY_SECONDS * 1000 + 50);
    } catch {
      if (generation.current === request) stop('소리를 재생하지 못했어요. 아래에서 소리 없이 비교할 수 있어요.');
    } finally {
      if (startGuard !== undefined) clearTimeout(startGuard);
    }
  }

  return <section aria-labelledby="stream-listen" className="my-5 border-y border-[#0042AF]/20 py-4">
    <h2 id="stream-listen" className="text-lg font-semibold">A와 B의 음 높이 비교</h2>
    <p data-requires-js className="mt-1 text-sm leading-6">볼륨을 낮추고 들어 보세요. 두 소리 모두 약 8초예요.</p>
    <div data-requires-js className="mt-3 flex flex-wrap gap-2">
      {(['close','far'] as const).map(pattern => <button className={`${buttonClass} ${playing===pattern?'bg-[#0042AF] text-white':'bg-white'} disabled:opacity-55`} key={pattern} type="button" aria-pressed={playing===pattern} disabled={!ready} onClick={()=>void play(pattern)}>{label[pattern]} 듣기</button>)}
      <button type="button" className={`${buttonClass} aria-disabled:opacity-45`} aria-disabled={!playing} onClick={()=>{if(playing)stop('재생을 멈췄어요.');}}>정지</button>
    </div>
    <p data-requires-js role="status" className="mt-2 min-h-6 text-sm">{ready ? status : '소리를 준비하고 있어요.'}</p>
    <noscript><p className="mt-2 text-sm leading-6">소리를 재생하려면 자바스크립트가 필요해요. 아래 설명은 바로 읽을 수 있어요.</p></noscript>
    <details className="mt-2 text-sm leading-6">
      <summary className="min-h-11 cursor-pointer py-2 underline underline-offset-4 focus-visible:outline focus-visible:outline-offset-2">소리 없이 비교하기</summary>
      <p>A와 B는 똑같이 높은 음, 낮은 음, 높은 음, 쉼을 반복해요. A에선 두 음의 높이가 가까워요. B에서는 가운데 음만 더 낮아요.</p>
      <p className="mt-2">소리가 나오는 때와 길이는 그대로예요. 달라진 건 가운데 음의 높이뿐이에요.</p>
    </details>
  </section>;
}

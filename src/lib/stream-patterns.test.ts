import { expect, it } from 'vitest';
import {streamSounds, STREAM_CELL_SECONDS, STREAM_GAIN, STREAM_HIGH_HZ, STREAM_LOW_HZ, STREAM_PLAY_SECONDS, STREAM_REPEAT_COUNT, STREAM_TONE_SECONDS} from './stream-patterns';
it('holds pulse, pauses, duration, loudness envelope input, and high tone fixed', () => {
  const close=streamSounds('close'), far=streamSounds('far');
  expect(close).toHaveLength(STREAM_REPEAT_COUNT*3);
  expect(close.map(({start,duration})=>[start,duration])).toEqual(far.map(({start,duration})=>[start,duration]));
  for(let cycle=0;cycle<STREAM_REPEAT_COUNT;cycle++){
    const p=cycle*3;
    expect(close.slice(p,p+3).map(x=>x.hz)).toEqual([STREAM_HIGH_HZ,STREAM_LOW_HZ.close,STREAM_HIGH_HZ]);
    expect(far.slice(p,p+3).map(x=>x.hz)).toEqual([STREAM_HIGH_HZ,STREAM_LOW_HZ.far,STREAM_HIGH_HZ]);
    expect(close[p].start).toBeCloseTo(cycle*4*STREAM_CELL_SECONDS);
    expect(close[p+2].start).toBeCloseTo((cycle*4+2)*STREAM_CELL_SECONDS);
    expect(close[p+2].start+STREAM_TONE_SECONDS).toBeLessThan((cycle+1)*4*STREAM_CELL_SECONDS);
  }
  expect(STREAM_HIGH_HZ-STREAM_LOW_HZ.far).toBeGreaterThan(STREAM_HIGH_HZ-STREAM_LOW_HZ.close);
  expect(STREAM_GAIN).toBeLessThan(.06);
  expect(STREAM_PLAY_SECONDS).toBeGreaterThan(7);
});

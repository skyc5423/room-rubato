export const STREAM_CELL_SECONDS = 0.16;
export const STREAM_TONE_SECONDS = 0.104;
export const STREAM_REPEAT_COUNT = 12;
export const STREAM_PLAY_SECONDS = STREAM_CELL_SECONDS * 4 * STREAM_REPEAT_COUNT;
export const STREAM_GAIN = 0.055;
export const STREAM_HIGH_HZ = 640;
export const STREAM_LOW_HZ = { close: 570, far: 320 } as const;
export type StreamPattern = keyof typeof STREAM_LOW_HZ;

export function streamSounds(pattern: StreamPattern) {
  return Array.from({length: STREAM_REPEAT_COUNT}, (_, cycle) =>
    [STREAM_HIGH_HZ, STREAM_LOW_HZ[pattern], STREAM_HIGH_HZ].map((hz, slot) => ({
      hz, start: (cycle * 4 + slot) * STREAM_CELL_SECONDS, duration: STREAM_TONE_SECONDS,
    })),
  ).flat();
}

import {expect,it} from 'vitest';
import {publicActivityURL} from '@/components/CopyActivityLink';
it('shares only the fixed public activity location, never the current URL or journal state',()=>{
 expect(publicActivityURL({comparison:'light-and-edges'})).toBe('https://room-rubato.vercel.app/compare/light-and-edges');
 expect(publicActivityURL({comparison:'gaze-and-frame?record=private'})).toBe('https://room-rubato.vercel.app/compare');
 expect(publicActivityURL({lesson:'light'})).toBe('https://room-rubato.vercel.app/notes?lesson=light');
 expect(publicActivityURL({lesson:'light&record=private'})).toBe('https://room-rubato.vercel.app/notes');
 expect(publicActivityURL({edition:'sign-order'})).toBe('https://room-rubato.vercel.app/observe/sign-order');
 expect(publicActivityURL({edition:'daily'})).toBe('https://room-rubato.vercel.app/daily');
 expect(publicActivityURL({edition:'ragtime'})).toBe('https://room-rubato.vercel.app/observe/ragtime');
 expect(publicActivityURL({edition:'two-waves'})).toBe('https://room-rubato.vercel.app/observe/two-waves');
});

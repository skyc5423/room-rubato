import React from 'react';
import {act,create,type ReactTestRenderer} from 'react-test-renderer';
import {afterEach,beforeEach,expect,it,vi} from 'vitest';
import {ExploreBackPosition} from '../src/components/ExploreBackPosition';

const windowEvents=new Map<string,()=>void>();
const documentEvents=new Map<string,()=>void>();
const raf=new Map<number,()=>void>();
let index=0,runner:ReactTestRenderer;
let selectedRoot:null|object=null;
const focus=vi.fn();
const scrollBy=vi.fn();
const querySelector=vi.fn(()=>selectedRoot);
const state={rubatoExploreBack:{href:'/observe/flavor',section:'read-title',top:54,hash:'#read-content',keyboard:true}};
const fakeLink={
 isConnected:true, offsetHeight:44, getAttribute:()=>'/observe/flavor',
 closest:(name:string)=>name==='section[aria-labelledby]'?{getAttribute:()=> 'read-title'}:null,
 getBoundingClientRect:()=>({top:104}), getClientRects:()=>[{}], focus,
};
const step=()=>{
 const entries=[...raf.values()];
 raf.clear();
 for(const next of entries)next();
};
beforeEach(()=>{
 windowEvents.clear();documentEvents.clear();raf.clear();index=0;selectedRoot=null;focus.mockClear();scrollBy.mockClear();
 vi.stubGlobal('location',{pathname:'/observe/flavor',hash:''});
 vi.stubGlobal('history',{state:null});
 vi.stubGlobal('document',{querySelector,addEventListener:(k:string,f:()=>void)=>documentEvents.set(k,f),removeEventListener:(k:string)=>documentEvents.delete(k)});
 vi.stubGlobal('window',{innerHeight:720,scrollBy,clearTimeout:(id:number)=>raf.delete(id),setTimeout:(callback:()=>void)=>{raf.set(++index,callback);return index;},addEventListener:(k:string,f:()=>void)=>windowEvents.set(k,f),removeEventListener:(k:string)=>windowEvents.delete(k)});
 act(()=>{runner=create(<ExploreBackPosition/>);});
});
afterEach(()=>{act(()=>runner?.unmount());vi.unstubAllGlobals();});
function returnToExplore() {
 Object.assign(location,{pathname:'/explore',hash:'#read-content'});
 Object.assign(history,{state});
 windowEvents.get('popstate')?.();
}
it('returns a cached history entry even when Explore is not yet present after popstate',()=>{
 returnToExplore();
 step();step(); // during transition; Explore still missing
 expect(focus).not.toHaveBeenCalled();
 selectedRoot={querySelectorAll:()=>[fakeLink]};
 step();
 expect(scrollBy).toHaveBeenCalledExactlyOnceWith({top:50,behavior:'instant'});
 expect(focus).toHaveBeenCalledExactlyOnceWith({preventScroll:true});
});
it('cancels restoration rather than taking focus away after fresh user input',()=>{
 returnToExplore();
 step();step();
 documentEvents.get('pointerdown')?.();
 selectedRoot={querySelectorAll:()=>[fakeLink]};
 step();
 expect(scrollBy).not.toHaveBeenCalled();
 expect(focus).not.toHaveBeenCalled();
});

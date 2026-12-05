'use client';
import {CopyActivityLink} from './CopyActivityLink';
import {LessonBridges} from './LessonBridges';

import {CinemaSequenceStudy} from './CinemaSequenceStudy';
import {ArchitectureCaseStudy} from './ArchitectureCaseStudy';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { usePersonaStore } from '@/lib/persona-store';
import { tasteLessons, TasteLesson } from '@/lib/taste-lessons';
import {notebookDraftKey,parseNotebookDraft,sameDraftBase,type NotebookDraft} from '@/lib/notebook-draft';
import { notebookReturn } from '@/lib/notebook-return';
import { emptyJournal, journalKey, parseJournal, updateJournal, suggestNext, TasteJournal, JournalEntry, ObservationChoice } from '@/lib/taste-journal';
import { TasteStudyDiagram } from './TasteStudyDiagram';
import { RhythmListening } from './RhythmListening';
import { RHYTHM_GRID_EXPLANATION } from '@/lib/rhythm-patterns';
import { ArtworkStudy } from './ArtworkStudy';
import { StudyPaths } from './StudyPaths';
import { TasteJournalCloudSync } from './TasteJournalCloudSync';
const cloudSyncEnabled = process.env.NEXT_PUBLIC_TASTE_CLOUD_SYNC === 'true';

const choices: { value: ObservationChoice; label: string }[] = [{ value:'a',label:'A 쪽' },{value:'b',label:'B 쪽'},{value:'both',label:'둘 다'},{value:'unsure',label:'아직 모르겠어요'}];
const stages = ['먼저 보기', '단서 읽기', '다시 보기'];
const button = 'min-h-11 rounded-xl border border-[#0042AF]/25 px-4 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4';

function allowlistedLesson(id?:string|null){
  return id&&tasteLessons.some(item=>item.id===id)?id:null;
}

export function TasteNotebook({initialLesson}:{initialLesson?:string} = {}) {
  const { authUser, isHydrated } = usePersonaStore();
  const owner = authUser?.userUuid || 'guest';
  const [loadedOwner,setLoadedOwner] = useState<string|null>(null);
  const [journal,setJournal] = useState<TasteJournal>(emptyJournal);
  const [storageError,setStorageError] = useState('');
  const [hasRestoreBackup,setHasRestoreBackup] = useState(false);
  const [selected,setSelected] = useState<string|null>(()=>allowlistedLesson(initialLesson));
  const [stage,setStage] = useState(0);
  const [variation,setVariation] = useState(60);
  const [neutralBackground,setNeutralBackground] = useState(false);
  useEffect(()=>setNeutralBackground(false),[selected,stage]);
  const [category,setCategory] = useState('전체');
  const [view,setView] = useState<'explore'|'saved'|'record'>('explore');
  const [notice,setNotice] = useState('');
  const [navigationError,setNavigationError]=useState('');
  const [draftEntryState,setDraftEntry] = useState<JournalEntry|null>(null);
  const [draftOwner,setDraftOwner] = useState<string|null>(null);
  const [recovery,setRecovery]=useState<{owner:string;value:NotebookDraft}|null>(null);
  const [draftStorageError,setDraftStorageError]=useState('');
  const draftBase = useRef<JournalEntry|null>(null);
  const lessonHeading = useRef<HTMLHeadingElement>(null);
  const notebookHeading = useRef<HTMLHeadingElement>(null);
  const stageHeading = useRef<HTMLHeadingElement>(null);
  const completedHeading = useRef<HTMLHeadingElement>(null);
  const requestedFocus = useRef<{ lessonId: string; target: 'stage' | 'complete' } | null>(null);
  const unsavedJournal = useRef(new Map<string, { base?: JournalEntry; entry: JournalEntry }>());
  function journalWithUnsaved(value: TasteJournal): TasteJournal {
    if (!unsavedJournal.current.size) return value;
    return { ...value, entries: { ...value.entries, ...Object.fromEntries(
      [...unsavedJournal.current].map(([id, pending]) => [id, pending.entry])
    ) } };
  }
  const hadLesson = useRef(false);
  const initialRouteFocusPending = useRef(!!allowlistedLesson(initialLesson));
  useEffect(()=>{
    if (!isHydrated) return;
    unsavedJournal.current.clear();
    try { setJournal(parseJournal(localStorage.getItem(journalKey(owner))));setStorageError(''); }
    catch { setJournal(emptyJournal());setStorageError('브라우저 저장소를 사용할 수 없어요. 이번 탐색은 가능하지만 창을 닫으면 기록이 사라질 수 있어요.'); }
    try { setHasRestoreBackup(!!localStorage.getItem(`${journalKey(owner)}:before-cloud-restore`)); } catch { setHasRestoreBackup(false); }
    try{const value=parseNotebookDraft(sessionStorage.getItem(notebookDraftKey(owner)));setRecovery(value?{owner,value}:null);setDraftStorageError('');}catch{setRecovery(null);setDraftStorageError('이 탭에 임시 수정을 보관할 수 없어요. 이동하거나 새로고침하기 전에 수정 내용을 저장하거나 복사해 주세요.');}
    setLoadedOwner(owner);setDraftEntry(null);setSelected(readLessonUrl());setStage(0);setVariation(60);setNotice('');
    const sync = (event: StorageEvent) => { if(event.key===journalKey(owner)) setJournal(journalWithUnsaved(parseJournal(event.newValue))); };
    window.addEventListener('storage',sync);return ()=>window.removeEventListener('storage',sync);
  },[owner,isHydrated]);
  const ready = isHydrated && loadedOwner===owner;
  useEffect(() => {
    if(!ready)return;
    if(selected){
      const initialRoute = initialRouteFocusPending.current;
      initialRouteFocusPending.current = false;
      hadLesson.current=true;
      // The server already shows the lesson. Do not interrupt a reader who scrolled,
      // used the keyboard or followed an anchor before the client was ready.
      const focused = typeof document==='undefined' ? null : document.activeElement;
      const hasUserFocus = focused && focused !== document.body &&
        focused !== document.documentElement && focused !== lessonHeading.current;
      const anchor = window.location?.hash;
      if(initialRoute && hasUserFocus)return;
      if(initialRoute && anchor){
        // The native jump can happen before the diagram has its final layout.
        if(anchor==='#notebook-storage'){
          document.getElementById('notebook-storage')?.scrollIntoView?.({block:'start',behavior:'instant'});
        } else if(anchor==='#lesson-heading' && window.matchMedia?.('(max-width: 639px)').matches){
          // A native hash jump can settle before mobile font metrics do.
          // Do not override scrolling or focus the reader has already chosen.
          const url = window.location.href;
          const heading = lessonHeading.current;
          let cancelled = false;
          const cancel = () => { cancelled = true; };
          const actions = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;
          for (const action of actions) window.addEventListener(action, cancel, {capture:true,passive:true});
          let frame = window.requestAnimationFrame(() => ensureVisible());
          function ensureVisible() {
            if(cancelled || !heading?.isConnected || window.location.href!==url)return;
            const active = document.activeElement;
            if(active!==heading && active!==document.body && active!==document.documentElement)return;
            const rect = heading.getBoundingClientRect();
            if(rect.top<12 || rect.bottom>window.innerHeight)
              heading.scrollIntoView?.({block:'start',behavior:'instant'});
          }
          document.fonts?.ready.then(() => {
            if(!cancelled){
              window.cancelAnimationFrame(frame);
              frame = window.requestAnimationFrame(ensureVisible);
            }
          });
          return () => {
            cancel();
            window.cancelAnimationFrame(frame);
            for (const action of actions) window.removeEventListener(action, cancel, true);
          };
        }
        return;
      }
      if(initialRoute && window.scrollY > 0)return;
      lessonHeading.current?.focus({preventScroll:true});
      lessonHeading.current?.scrollIntoView?.({block:'start',behavior:'instant'});
    }else if(hadLesson.current){
      notebookHeading.current?.focus({preventScroll:true});
      notebookHeading.current?.scrollIntoView?.({block:'start',behavior:'instant'});
      hadLesson.current=false;
    }
  }, [ready,selected]);
  // Native history is supported by Next: each lesson/list transition has a reloadable URL.
  function writeLessonUrl(id:string|null,replace=false){
    if(!window.location?.href || !window.history)return;
    const url=new URL(window.location.href);
    if(url.pathname!=='/notes')return;
    if(id)url.searchParams.set('lesson',id);
    else {
      url.searchParams.delete('lesson');
      // The lesson heading does not exist in the notebook list.
      if(url.hash==='#lesson-heading')url.hash='';
    }
    if(url.href===window.location.href)return;
    const data={...window.history.state};
    // Let Next copy its own internal state and synchronize the canonical URL.
    delete data.__NA;delete data._N;delete data.__PRIVATE_NEXTJS_INTERNALS_TREE;
    try{window.history[replace?'replaceState':'pushState'](data,'',url.href);setNavigationError('');}
    catch{setNavigationError('주소를 바꾸지 못했어요. 새로고침하면 이전 탐색이 열릴 수 있어요.');}
  }
  function readLessonUrl(){
    const id=window.location?.href?new URL(window.location.href).searchParams.get('lesson'):initialLesson;
    return allowlistedLesson(id);
  }
  function showLesson(id:string|null){
    const saved=id?journal.entries[id]:undefined;
    setSelected(id);setStage(saved?.after?2:saved?.before?1:0);
    setVariation(saved?.afterSetting??saved?.beforeSetting??60);
  }
  const routeOwner=useRef<string|null>(null);
  const routeProp=useRef<string|undefined>(undefined);
  useEffect(()=>{
    if(!ready||draftEntryState&&draftOwner===owner)return;
    if(routeOwner.current===owner&&routeProp.current===initialLesson)return;
    routeOwner.current=owner;routeProp.current=initialLesson;
    const id=readLessonUrl();showLesson(id);
    if(!id)writeLessonUrl(null,true);
  },[ready,owner,initialLesson,draftEntryState,draftOwner]);
  const draftEntry = ready&&draftOwner===owner?draftEntryState:null;
  useEffect(()=>{if(ready&&selected){lessonHeading.current?.focus({preventScroll:true});lessonHeading.current?.scrollIntoView?.({block:'start',behavior:'instant'});}},[!!draftEntry]);
  useEffect(()=>{
    if(!draftEntry||!draftBase.current)return;
    try{sessionStorage.setItem(notebookDraftKey(owner),JSON.stringify({version:1,base:draftBase.current,entry:draftEntry,stage,variation}));setDraftStorageError('');}
    catch{setDraftStorageError('임시 수정 보관에 실패했어요. 이동하거나 새로고침하기 전에 메모를 복사해 주세요. 기존 기록은 유지됩니다.');}
  },[draftEntry,owner,stage,variation]);
  useEffect(()=>{
    if(!draftEntry)return;
    const warn=(event:BeforeUnloadEvent)=>{event.preventDefault();event.returnValue='';};
    window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn);
  },[!!draftEntry]);
  useEffect(()=>{
    if(!ready)return;
    const onPop=()=>{
      const withinNotebook=!window.location?.href||new URL(window.location.href).pathname==='/notes';
      if(withinNotebook&&readLessonUrl()===selected)return; // Anchor-only history is not a lesson exit.
      // Back/Forward is not intercepted. Keep an explicit recovery copy, never a journal save.
      if(draftEntry&&draftBase.current){
        const value:NotebookDraft={version:1,base:draftBase.current,entry:draftEntry,stage,variation};
        setRecovery({owner,value});
        try{sessionStorage.setItem(notebookDraftKey(owner),JSON.stringify(value));}
        catch{setDraftStorageError('임시 수정을 이 화면에 보관했지만 탭 저장에 실패했어요. 새로고침 전에 수정을 이어가 저장하거나 메모를 복사해 주세요.');}
        setDraftEntry(null);draftBase.current=null;
      }
      if(window.location?.href&&new URL(window.location.href).pathname!=='/notes')return;
      const id=readLessonUrl();showLesson(id);if(!id)writeLessonUrl(null,true);
    };
    window.addEventListener('popstate',onPop);return()=>window.removeEventListener('popstate',onPop);
  },[ready,owner,journal,draftEntry,stage,variation,selected]);
  const pendingRecovery=ready&&recovery?.owner===owner?recovery.value:null;
  function clearTabDraft():boolean {
    try{sessionStorage.removeItem(notebookDraftKey(owner));setRecovery(null);setDraftStorageError('');return true;}
    catch{setDraftStorageError('임시 수정을 지우지 못했어요. 내용이 남아 있을 수 있어요. 메모를 복사한 뒤 다시 시도해 주세요.');return false;}
  }
  function discardDraft():boolean {
    if(draftEntry&&!clearTabDraft())return false;
    setDraftEntry(null);draftBase.current=null;return true;
  }
  function recoverDraft(){
    if(!pendingRecovery)return;
    try{
      const current=parseJournal(localStorage.getItem(journalKey(owner)));
      if(!sameDraftBase(current.entries[pendingRecovery.entry.lessonId],pendingRecovery.base)){setJournal(current);setDraftStorageError('원래 기록이 바뀌었거나 삭제되어 임시 수정을 이어갈 수 없어요. 아래 메모를 복사해 보관한 뒤 임시 수정을 버려주세요.');return;}
      draftBase.current=pendingRecovery.base;setDraftOwner(owner);setDraftEntry(pendingRecovery.entry);setSelected(pendingRecovery.entry.lessonId);writeLessonUrl(pendingRecovery.entry.lessonId);setStage(pendingRecovery.stage);setVariation(pendingRecovery.variation);setRecovery(null);setNotice('임시 수정을 불러왔어요. 저장하기 전까지 기존 기록은 바뀌지 않습니다.');
    }catch{setDraftStorageError('기존 기록을 확인할 수 없어 임시 수정을 불러오지 않았어요. 메모를 복사해 보관해 주세요.');}
  }
  const currentJournal = ready?journal:emptyJournal();
  const lesson = tasteLessons.find(n=>n.id===selected);
  const persistedEntry = lesson?currentJournal.entries[lesson.id]:undefined;
  const entry = draftEntry?.lessonId===lesson?.id && draftEntry ? draftEntry : persistedEntry;
  const reviewOnly = !!persistedEntry?.completedAt && draftEntry?.lessonId!==lesson?.id;
  const moveStage = (next: number) => {
    if (selected && stage !== next) requestedFocus.current = { lessonId: selected, target: 'stage' };
    setStage(next);
  };
  useEffect(() => {
    const request = requestedFocus.current;
    if (!ready || !request) return;
    if (request.lessonId !== selected) { requestedFocus.current = null; return; }
    if (request.target === 'complete' && !reviewOnly) return;
    const target = request.target === 'complete' ? completedHeading.current : stageHeading.current;
    if (!target) return;
    requestedFocus.current = null;
    target.focus({ preventScroll: true });
    target.scrollIntoView?.({ block: 'start', behavior: 'instant' });
  }, [ready, selected, stage, reviewOnly]);
  const variationLabel = lesson?.diagram==='perspective'?'B 그림의 소실점 위치':lesson?.diagram==='rhythm'?'B 배열의 간격 변화':lesson?.diagram==='space'?'B 구획의 불투명도':lesson?.diagram==='context'?'B 구성의 어긋남':lesson?.diagram==='contrast'?'두 배경의 명도':lesson?.diagram==='complexity'?'B 도형의 크기':'B 도형의 명암 대비';
  const completed = tasteLessons.filter(n=>currentJournal.entries[n.id]?.completedAt);
  const returnProgress = notebookReturn(currentJournal);
  const resumeId = returnProgress.kind==='continue'?returnProgress.target?.id:undefined;
  const nextId = suggestNext(tasteLessons.map(n=>n.id),currentJournal);
  const categories = ['전체',...new Set(tasteLessons.map(n=>n.category))];
  const visible = useMemo(()=>tasteLessons.filter(n=>(category==='전체'||n.category===category)&&(view==='explore'||(view==='saved'?currentJournal.entries[n.id]?.bookmarked:currentJournal.entries[n.id]))),[category,view,currentJournal]);
  function save(id:string,patch:Parameters<typeof updateJournal>[3],commitDraft=false) {
    if(!ready) return false;
    if(pendingRecovery?.entry.lessonId===id&&!draftEntry){setDraftStorageError('먼저 남아 있는 임시 수정을 이어가거나 버려주세요.');return false;}
    if(draftEntry?.lessonId===id&&!commitDraft){setDraftEntry({...draftEntry,...patch,updatedAt:new Date().toISOString()});return true;}
    const version = tasteLessons.find(n=>n.id===id)!.version;
    const pending = unsavedJournal.current.get(id);
    const saveWarning = '기록을 브라우저에 저장하지 못했어요. 창을 닫기 전에 내보내기로 보관해 주세요.';
    const rememberUnsent = (baseEntry: JournalEntry | undefined, updated: TasteJournal) => {
      unsavedJournal.current.set(id, { base: pending ? pending.base : baseEntry, entry: updated.entries[id] });
      setJournal(journalWithUnsaved(updated));
      setStorageError(saveWarning);
    };
    let base: TasteJournal;
    try { base=parseJournal(localStorage.getItem(journalKey(owner))); }
    catch {
      if (commitDraft) {
        if (draftEntry) setNotice('기존 기록을 확인할 수 없어 수정을 저장하지 않았어요. 메모를 따로 보관해 주세요.');
        else setStorageError(saveWarning);
        return false;
      }
      rememberUnsent(journal.entries[id],updateJournal(journal,id,version,patch));
      return false;
    }
    if (commitDraft && draftEntry && JSON.stringify(base.entries[id])!==JSON.stringify(draftBase.current)) {
      setJournal(journalWithUnsaved(base));
      setNotice('다른 탭에서 기록이 바뀌었어요. 현재 수정은 저장하지 않았습니다. 메모를 따로 보관한 뒤 수정을 취소하고 최신 기록을 확인해 주세요.');
      return false;
    }
    if (pending && JSON.stringify(base.entries[id])!==JSON.stringify(pending.base)) {
      setJournal(journalWithUnsaved(base));
      setStorageError('다른 탭에서 이 활동 기록을 바꿨어요. 덮어쓰지 않았어요. 현재 내용은 창을 닫기 전에 내보내기로 보관해 주세요.');
      return false;
    }
    const updated=updateJournal(base,id,version,{...pending?.entry,...patch});
    try {
      localStorage.setItem(journalKey(owner),JSON.stringify(updated));
      unsavedJournal.current.delete(id);
      setJournal(journalWithUnsaved(updated));
      setStorageError(unsavedJournal.current.size ? saveWarning : '');
      return true;
    } catch {
      if (commitDraft) setStorageError(draftEntry ? '수정을 저장하지 못했어요. 수정 중인 메모를 복사해 보관해 주세요. 기존 기록은 유지됩니다.' : saveWarning);
      else rememberUnsent(base.entries[id],updated);
      return false;
    }
  }
  function open(n:TasteLesson) {
    if(draftEntry&&!window.confirm('저장하지 않은 수정을 버리고 다른 탐색을 열까요? 기존 기록은 유지돼요.'))return;
    const saved = currentJournal.entries[n.id];
    if(!discardDraft())return;
    setSelected(n.id);writeLessonUrl(n.id);
    setStage(saved?.after ? 2 : saved?.before ? 1 : 0);
    setVariation(saved?.afterSetting ?? saved?.beforeSetting ?? 60);
    setNotice('');
  }
  function deleteEntry(id:string) {
    if (!ready || !window.confirm('이 브라우저의 이 탐색 기록과 메모, 저장 표시를 지울까요? 이 작업은 되돌릴 수 없어요. 기존 설문 응답은 유지됩니다.')) return;
    try {
      const base=parseJournal(localStorage.getItem(journalKey(owner)));
      const entries={...base.entries};delete entries[id];
      const updated:TasteJournal={version:1,entries};
      localStorage.setItem(journalKey(owner),JSON.stringify(updated));
      unsavedJournal.current.delete(id);
      setJournal(journalWithUnsaved(updated));
      if(draftEntry||pendingRecovery?.entry.lessonId===id)clearTabDraft();
      setDraftEntry(null);draftBase.current=null;
      setStorageError(unsavedJournal.current.size ? '다른 활동에 저장하지 못한 기록이 남아 있어요.' : '');
      setStage(0);setVariation(60);setNotice('이 탐색 기록을 지웠어요.');
    } catch {setStorageError('기록을 지우지 못했어요. 브라우저 저장소 설정을 확인해 주세요.');}
  }
  function replaceFromCloud(value: TasteJournal): boolean {
    if (!ready) return false;
    if(draftEntry&&!window.confirm('저장하지 않은 수정을 버리고 서버 기록을 불러올까요? 저장된 브라우저 기록만 복구용 사본에 보관됩니다.'))return false;
    if(pendingRecovery&&!draftEntry&&!window.confirm('이 탭의 임시 수정을 버리고 서버 기록을 불러올까요?'))return false;
    try {
      // Retain the browser copy before explicit replacement. Never upload this backup.
      // One user-visible backup per account, containing committed journal edits, not unsaved drafts.
      localStorage.setItem(`${journalKey(owner)}:before-cloud-restore`, JSON.stringify(currentJournal));
      setHasRestoreBackup(true);
      localStorage.setItem(journalKey(owner), JSON.stringify(value));
      setJournal(value); if(draftEntry||pendingRecovery)clearTabDraft(); setDraftEntry(null);draftBase.current=null; setSelected(null); writeLessonUrl(null); setStage(0); setStorageError('');
      return true;
    } catch { setStorageError('브라우저 기록을 보관할 수 없어 서버 기록 불러오기를 중단했어요.'); return false; }
  }
  function exportRestoreBackup() {
    try {
      const raw = localStorage.getItem(`${journalKey(owner)}:before-cloud-restore`);
      if (!raw) return;
      const url = URL.createObjectURL(new Blob([raw], {type:'application/json'}));
      const a=document.createElement('a'); a.href=url; a.download='room-rubato-before-cloud-restore.json'; a.click(); URL.revokeObjectURL(url);
    } catch { setStorageError('이전 브라우저 기록을 내보내지 못했어요.'); }
  }
  function clearRestoreBackup() {
    if (!window.confirm('서버 기록을 불러오기 전에 보관한 이전 브라우저 사본만 삭제할까요? 현재 관찰실 기록은 유지돼요.')) return;
    try { localStorage.removeItem(`${journalKey(owner)}:before-cloud-restore`); setHasRestoreBackup(false); }
    catch { setStorageError('이전 브라우저 사본을 지우지 못했어요.'); }
  }
  function exportNotes() {
    const text=tasteLessons.filter(n=>currentJournal.entries[n.id]).map(n=>{
      const e=currentJournal.entries[n.id];const label=(c?:ObservationChoice)=>choices.find(x=>x.value===c)?.label||'기록 없음';
      return `${n.title}\n첫 선택: ${label(e.before)} / 다시 선택: ${label(e.after)}\n도식 설정(점수 아님): ${e.beforeSetting ?? '없음'} → ${e.afterSetting ?? '없음'}\n메모: ${e.memo||'없음'}\n출처: ${n.sources.map(s=>s.url).join('\n')}\n`;
    }).join('\n---\n');
    const url=URL.createObjectURL(new Blob([`Room Rubato · 내 감상 기록\n개인 감상 기록이며 성격 검사 결과가 아닙니다.\n\n${text}`],{type:'text/plain;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download='room-rubato-notes.txt';a.click();URL.revokeObjectURL(url);
  }
  const pick=(phase:'before'|'after')=><div className="mt-5 grid grid-cols-2 gap-2" aria-label={phase==='before'?'첫 감상 선택':'다시 감상한 선택'}>{choices.map(c=><button type="button" key={c.value} disabled={!ready||reviewOnly||neutralBackground} aria-pressed={entry?.[phase]===c.value} className={`${button} ${entry?.[phase]===c.value?'bg-[#0042AF] text-white':'bg-white'}`} onClick={()=>save(lesson!.id,phase==='before'?{before:c.value,beforeSetting:lesson!.diagram==='syncopation'?undefined:variation,after:undefined,afterSetting:undefined,completedAt:undefined}:{after:c.value,afterSetting:lesson!.diagram==='syncopation'?undefined:variation})}>{c.label}</button>)}</div>;
  return <section data-taste-notebook className="mx-auto max-w-6xl px-5 pb-20 pt-6 sm:pt-32 text-[#010D6E]" aria-labelledby={lesson?'lesson-heading':'notebook-heading'}>
    {!lesson&&<header className="grid gap-6 border-b border-[#0042AF]/20 pb-8 md:grid-cols-[1.5fr_1fr]">
      <div><p className="text-sm tracking-wide text-[#0042AF]">ROOM RUBATO / 관찰실</p><h1 id="notebook-heading" ref={notebookHeading} tabIndex={-1} className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">좋아하는 이유를 찾아보는 시간</h1><p className="mt-4 max-w-xl leading-7">명암과 간격을 바꾸고, 리듬을 들어보세요. 설명을 읽기 전후에 고른 답과 그 이유를 남길 수 있어요.</p></div>
      <div className="rounded-2xl border border-[#0042AF]/25 bg-[#fffdf7] p-4"><p className="text-sm font-semibold">{completed.length>0?`내가 살펴본 단서 ${completed.length}개`:'처음이라면 명암부터'}</p><p className="mt-2 text-sm leading-6">도식에서 두 번 고르고, 원하는 순서로 열어요.</p><button type="button" disabled={!ready} className="mt-3 min-h-11 rounded-xl bg-[#0042AF] px-4 text-sm font-semibold text-white disabled:opacity-50" onClick={()=>open(tasteLessons.find(n=>n.id===(resumeId||nextId||returnProgress.target?.id||tasteLessons[0].id))!)}>{resumeId?'멈춘 탐색 이어보기':completed.length===0?'첫 탐색 시작':nextId?'아직 안 본 단서 살펴보기':'다시 보고 싶은 단서 찾기'} →</button></div>
    </header>}
    {!lesson&&<a href="#notebook-storage" className="mt-2 inline-flex min-h-11 items-center text-sm underline underline-offset-4">저장 범위와 기록 관리 보기</a>}
    {navigationError&&<p role="alert" className="mt-3 rounded-xl bg-amber-100 p-3 text-sm">{navigationError}</p>}
    {ready&&draftStorageError&&<p role="alert" className="mt-3 rounded-xl bg-amber-100 p-3 text-sm">{draftStorageError}</p>}
    {ready&&draftStorageError&&!draftEntry&&!pendingRecovery&&<button className={button} onClick={()=>{if(window.confirm('이 탭에 남은 임시 수정 사본을 지울까요? 저장된 기록은 유지돼요.'))clearTabDraft();}}>임시 사본 삭제 다시 시도</button>}
    {pendingRecovery&&!draftEntry&&<aside className="my-4 rounded-xl border border-[#0042AF]/20 bg-white p-4" aria-label="남아 있는 임시 수정"><h2 className="font-semibold">이 탭에 저장하지 않은 수정이 있어요</h2><p className="mt-2 text-sm leading-6">{tasteLessons.find(l=>l.id===pendingRecovery.entry.lessonId)?.title} · 기존 기록은 바뀌지 않았어요. 원래 기록이 바뀌거나 삭제됐다면 이어갈 수 없어요.</p><div className="mt-3 flex flex-wrap gap-2"><button className={button} onClick={recoverDraft}>임시 수정 이어가기</button><button className={button} onClick={()=>{if(window.confirm('이 탭의 임시 수정만 버릴까요? 저장된 기록은 유지돼요.'))clearTabDraft();}}>임시 수정 버리기</button></div><details className="mt-3"><summary className="min-h-11 cursor-pointer py-2 text-sm underline">임시 메모 복사하기</summary><textarea aria-label="임시 수정 메모" readOnly value={pendingRecovery.entry.memo} className="w-full min-h-24 border p-2"/></details><p className="mt-2 text-xs leading-5">이 탭에서만 보관하며 서버로 보내지 않아요. 탭을 닫으면 사라질 수 있어요.</p></aside>}
    {storageError&&<p role="alert" className="mt-3 rounded-xl bg-amber-100 p-3 text-sm">{storageError}</p>}
    {!ready&&<p role="status" className="sr-only">기록을 불러오는 중이에요.</p>}
    {!lesson&&<div className="my-6 flex flex-wrap items-center gap-2" aria-label="노트 보기 방식">{([{id:'explore',label:'전체 탐색'},{id:'saved',label:'다시 볼 단서'},{id:'record',label:'내 기록'}] as const).map(v=><button key={v.id} className={`${button} ${view===v.id?'bg-[#0042AF] text-white':'bg-white/60'}`} aria-pressed={view===v.id} onClick={()=>{if(draftEntry&&!window.confirm('저장하지 않은 수정을 버리고 이동할까요? 기존 기록은 유지돼요.'))return;if(!discardDraft())return;setView(v.id);setSelected(null);setCategory('전체');}}>{v.label}</button>)}<button className={`${button} ml-auto`} disabled={!ready||!Object.keys(currentJournal.entries).length} onClick={exportNotes}>기록 내보내기</button></div>}
    {lesson ? <article className="rounded-2xl border border-[#0042AF]/20 bg-white/85 p-5 max-sm:p-3 sm:p-8">
      <button type="button" className="inline-flex min-h-11 items-center text-sm font-semibold text-[#0042AF] underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4" onClick={()=>{if(draftEntry&&!window.confirm('저장하지 않은 수정을 버리고 목록으로 갈까요? 기존 기록은 유지돼요.'))return;if(!discardDraft())return;setSelected(null);writeLessonUrl(null);}}>← 목록으로</button>
      <p className="text-xs leading-5 text-[#4F5270]">{lesson.category} · 두 번 고르기</p><h1 id="lesson-heading" ref={lessonHeading} tabIndex={-1} className="mt-1 text-2xl font-semibold leading-tight sm:text-3xl focus:outline-none">{lesson.title}</h1>
      {reviewOnly&&<aside className="mt-4 rounded-xl bg-[#edf2ee] p-4 text-sm leading-6"><p>완료한 기록을 다시 보고 있어요. 선택과 메모는 그대로 유지됩니다. 도식은 자유롭게 움직여 비교할 수 있어요.</p><details className="mt-2"><summary className="min-h-11 cursor-pointer py-2 underline underline-offset-4">저장된 질문과 설정 보기</summary><dl className="mt-2 space-y-2"><dt className="font-semibold">첫 질문: {lesson.prompt}</dt><dd>{choices.find(c=>c.value===persistedEntry?.before)?.label||'미선택'}{persistedEntry?.beforeSetting!==undefined?` · 도식 설정 ${persistedEntry.beforeSetting}`:''}</dd><dt className="font-semibold">다시 본 질문: {lesson.reflection}</dt><dd>{choices.find(c=>c.value===persistedEntry?.after)?.label||'미선택'}{persistedEntry?.afterSetting!==undefined?` · 도식 설정 ${persistedEntry.afterSetting}`:''}</dd></dl><p className="mt-2 text-xs">질문이나 설정도 달라졌다면 선택의 차이가 학습만으로 생겼다고 볼 수는 없어요.</p></details><button className={`${button} mt-3`} onClick={()=>{if(pendingRecovery){setDraftStorageError('먼저 남아 있는 임시 수정을 이어가거나 버려주세요.');return;}draftBase.current={...persistedEntry!};setDraftOwner(owner);setDraftEntry({...persistedEntry!});}}>현재 기록 편집하기</button></aside>}{draftEntry&&<aside className="mt-4 rounded-xl bg-amber-50 p-4 text-sm leading-6"><p>수정 중이에요. 아래에서 저장하기 전까지 기존 기록은 유지돼요. 임시 수정은 이 탭에만 보관하며 서버로 보내지 않아요. 새로고침하거나 다른 페이지에서 돌아오면 이어갈 수 있지만, 탭을 닫으면 사라질 수 있어요. 보관 오류가 표시되면 이동 전에 메모를 복사해 주세요. 저장하면 기존 기록을 교체합니다.</p><button className={`${button} mt-3`} onClick={()=>{if(!discardDraft())return;setStage(2);setVariation(persistedEntry?.afterSetting??persistedEntry?.beforeSetting??60);setNotice('수정을 취소했어요. 기존 기록을 유지합니다.');}}>수정 취소 · 기존 기록 보기</button></aside>}
      {stage>0&&<button className={`${button} mt-4`} onClick={()=>{moveStage(0);setNotice('');}}>첫 관찰 다시 보기</button>}
      <ol className="my-3 grid grid-cols-3 gap-2" aria-label="탐색 단계">{stages.map((s,i)=><li key={s} className={`border-b-2 pb-1.5 text-sm ${stage===i?'border-[#0042AF] font-semibold':'border-[#0042AF]/20 text-[#4F5270]'}`} aria-current={stage===i?'step':undefined}>{i+1}. {lesson.diagram==='syncopation'&&i!==1?(i===0?'먼저 듣기':'다시 듣기'):s}</li>)}</ol>
      {stage!==1&&<h2 ref={stageHeading} tabIndex={-1} className="mb-2 scroll-mt-4 text-lg font-semibold leading-7 sm:scroll-mt-28">{stage===0?lesson.prompt:lesson.reflection}</h2>}
      {stage===1&&<section className="mb-4 max-w-3xl" aria-labelledby="notebook-clue-heading">
        <h2 id="notebook-clue-heading" ref={stageHeading} tabIndex={-1} className="scroll-mt-4 text-lg font-semibold leading-7 sm:scroll-mt-28">관찰할 단서</h2>
        <p className="mt-2 leading-6">{lesson.lookFor[0]}</p>
        <button className={`${button} mt-3 bg-[#010D6E] text-white`} onClick={()=>moveStage(2)}>이제 다시 보고 기록하기 →</button>
        <details className="mt-2 border-y border-[#0042AF]/15 py-1">
          <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold underline underline-offset-4">설명 더 읽기</summary>
          <p className="text-sm font-semibold text-[#0042AF]">{lesson.term}</p>
          {lesson.explanation.map(p=><p key={p} className="mt-4 leading-7">{p}</p>)}
          <ul className="mt-4 list-disc space-y-2 pl-5 leading-7">{lesson.lookFor.slice(1).map(p=><li key={p}>{p}</li>)}</ul>
          <p className="mt-4 pb-3 text-xs leading-6 text-[#010D6E]/75">{lesson.distinction}</p>
        </details>
      </section>}
      <div className={stage===1?'max-w-3xl':"grid gap-4 lg:grid-cols-[1.1fr_1fr]"}>
        <div><TasteStudyDiagram kind={lesson.diagram} variation={variation} labels={[lesson.a,lesson.b]} neutralBackground={neutralBackground}/>
          {lesson.diagram==='contrast'&&<div className="mt-3">
            <button className={`${button} w-full bg-[#edf2ee] font-semibold sm:w-auto`} disabled={!ready} aria-pressed={neutralBackground} onClick={()=>setNeutralBackground(!neutralBackground)}>{neutralBackground?'원래 배경으로 돌아가기':'두 배경을 같은 회색으로 가리기'}</button>
            <p className="mt-2 text-sm leading-6" role="status">{neutralBackground?'가운데 두 사각형의 색 값은 #7e948c로 같아요. 선택을 남기려면 원래 배경으로 돌아가세요.':'배경만 바꿔 비교해 보세요. 이 동작은 기록에 남지 않아요.'}</p>
            <details className="mt-1"><summary className="min-h-11 cursor-pointer py-3 text-sm underline underline-offset-4">색이 다르게 보이는 이유</summary><p className="pb-3 text-xs leading-6">화면, 빛, 색을 보는 방식에 따라 인상은 다를 수 있어요. <a className="underline" href="https://www.exploratorium.edu/snacks/color-contrast" target="_blank" rel="noopener noreferrer">Exploratorium의 색 대비 설명 ↗</a>을 참고해 도식을 만들었어요.</p></details>
          </div>}
          {lesson.diagram==='syncopation'?<RhythmListening key={lesson.id}/>:<label className="mt-3 block text-sm font-semibold">{lesson.diagram==='perspective'?'B 그림의 소실점 위치':lesson.diagram==='rhythm'?'B 배열의 간격 변화':lesson.diagram==='space'?'B 구획의 불투명도':lesson.diagram==='context'?'B 구성의 어긋남':lesson.diagram==='contrast'?'두 배경의 명도':lesson.diagram==='complexity'?'B 도형의 크기':'B 도형의 명암 대비'}<input aria-label={variationLabel} aria-valuetext={`${variation} / 100 · 설명용 도식 설정, 점수 아님`} type="range" disabled={!ready||neutralBackground} min="0" max="100" value={variation} onChange={e=>setVariation(Number(e.target.value))} className="mt-1 min-h-11 w-full accent-[#0042AF]"/></label>}{lesson.diagram==='syncopation'?<p className="mt-3 text-xs leading-5 text-[#010D6E]/65">{RHYTHM_GRID_EXPLANATION} 소리를 듣기 어려우면 ‘소리 없이 위치 비교하기’를 펼쳐보세요.</p>:<><details className="mt-1 border-t border-[#0042AF]/15"><summary className="min-h-11 cursor-pointer py-3 text-sm text-[#4F5270]">도식 설정과 초기화</summary><div className="pb-3"><p className="text-xs leading-5 text-[#010D6E]/65">직접 만든 설명용 도식입니다. 선택한 순간의 도식 설정을 기록에 함께 남겨요. 같은 조건으로 비교하려면 처음 설정으로 되돌려 보세요.</p><button className={`${button} mt-3`} disabled={!ready||neutralBackground} onClick={()=>setVariation(60)}>도식 기본 설정으로</button>{entry?.beforeSetting!==undefined&&<button className={`${button} mt-3 ml-2`} disabled={!ready||neutralBackground} onClick={()=>setVariation(entry.beforeSetting!)}>첫 선택 당시 설정으로 ({entry.beforeSetting})</button>}</div></details></>}
        </div>
        <div>{stage===0&&<><p className="mt-3 text-base leading-7">{lesson.diagram==='syncopation'?'A와 B를 차례로 들어보세요. 소리를 듣기 어렵다면 도식으로 비교할 수 있어요.':'슬라이더로 그림을 바꿔보세요.'} 고르기 어렵다면 ‘둘 다’나 ‘아직 모르겠어요’를 선택해도 돼요.</p>{pick('before')}<button disabled={!entry?.before} className={`${button} mt-6 w-full bg-[#010D6E] text-white disabled:opacity-40`} onClick={()=>moveStage(1)}>선택했어요 · 관찰할 단서 읽기 →</button></>}
        {stage===2&&<>{pick('after')}<button disabled={!entry?.after||reviewOnly||neutralBackground} className={`${button} mt-4 w-full bg-[#010D6E] text-white disabled:opacity-40`} onClick={()=>{if(!save(lesson.id,{...(draftEntry||{}),completedAt:persistedEntry?.completedAt||new Date().toISOString()},true))return;if(draftEntry)clearTabDraft();setDraftEntry(null);draftBase.current=null;requestedFocus.current={lessonId:lesson.id,target:'complete'};setNotice('탐색 기록을 남겼어요. 아래에서 이어볼 단서를 골라보세요.');}}>{draftEntry?'수정한 기록 저장하기':'이번 탐색 마치기'}</button>{entry?.before&&entry?.after&&<p className="mt-4 rounded-xl bg-[#edf2ee] p-4 text-sm leading-6">{entry.before===entry.after?'같은 답을 골랐어요. 처음과 같은 이유인지, 다른 이유가 생겼는지 생각해 보세요.':'두 번의 답이 달라졌어요. 설명, 질문, 도식 설정 중 무엇이 달라졌는지 기록해 보세요. 성향이 바뀌었다는 뜻은 아닙니다.'}</p>}<details open={draftEntry||entry?.memo?true:undefined} className="mt-3"><summary className="min-h-11 cursor-pointer py-3 text-sm underline underline-offset-4">메모 추가 (선택)</summary><label className="block text-sm font-semibold" htmlFor="observation-memo">어디에 눈이 갔나요?</label><textarea id="observation-memo" readOnly={reviewOnly} aria-readonly={reviewOnly} maxLength={1500} value={entry?.memo||''} onChange={e=>save(lesson.id,{memo:e.target.value})} placeholder="예: 어느 쪽의 경계가 먼저 보였는지 적어 보세요." className="mt-2 min-h-28 w-full rounded-xl border border-[#0042AF]/65 bg-white p-3 text-sm leading-6 placeholder:text-[#010D6E]/70"/></details><p className="mt-3 text-sm" role="status">{notice}</p></>}
        </div>
      </div>
      {reviewOnly&&stage===2&&ready&&<section aria-label="완료 후 다음 활동" className="mt-5 border-t border-[#0042AF]/20 pt-4">
        <h2 ref={completedHeading} tabIndex={-1} className="scroll-mt-4 text-lg font-semibold sm:scroll-mt-28">다음에 해볼 것</h2>
        {!authUser&&<p className="mt-1 text-sm leading-6 text-[#4F5270]">이 브라우저에 기록을 저장했어요. 나중에 같은 브라우저에서 다시 볼 수 있어요.</p>}
        {nextId?(()=>{const next=tasteLessons.find(item=>item.id===nextId);return next&&<button type="button" className={`${button} mb-2 mt-2 bg-[#0042AF] text-white`} onClick={()=>open(next)}>{next.title} →</button>;})():<button type="button" className={`${button} mb-2 mt-2`} onClick={()=>open(tasteLessons[0])}>첫 활동 다시 보기 →</button>}
        <CopyActivityLink key={lesson.id} target={{lesson:lesson.id}} />
      </section>}
      <details className="mt-5 border-y border-[#0042AF]/20 py-1"><summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold">이 활동 기록 관리</summary>
        <p className="mt-1 text-sm leading-6">{lesson.subtitle}</p>
        <p className="mt-2 text-sm leading-6 text-[#4F5270]">선택과 메모는 {authUser?'현재 계정의':'게스트'} 기록으로 이 브라우저에 먼저 저장돼요.</p>
        <div className="my-2 flex flex-wrap items-center gap-2"><button className={button} disabled={!ready} aria-pressed={!!entry?.bookmarked} onClick={()=>save(lesson.id,{bookmarked:!entry?.bookmarked})}>{entry?.bookmarked?'✓ 다시 볼 단서에 저장됨':'＋ 다시 볼 단서에 저장'}{draftEntry?' (수정 저장 전)':''}</button>{entry&&<button className={button} onClick={()=>deleteEntry(lesson.id)}>이 탐색 기록 지우기</button>}</div>
        <a href="#notebook-storage" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">저장·기록 관리</a>
      </details>
      {lesson.id==='space'&&<ArchitectureCaseStudy key={lesson.id}/>}
      {lesson.id==='context'&&<CinemaSequenceStudy key={lesson.id}/>}
      <ArtworkStudy key={lesson.id} lessonId={lesson.id}/>
      {lesson.diagram==='syncopation'&&<aside className="mt-6 rounded-2xl border border-[#0042AF]/20 bg-white p-5 text-sm leading-7"><h3 className="font-semibold">다른 음악의 반복도 들어볼까요? · 선택 활동</h3><p className="mt-2">위 합성 클릭은 장단을 재현한 소리가 아닙니다. 아래 기관 자료를 따로 듣고, 되풀이되는 흐름에서 무엇이 같고 다른지 내 말로 적어보세요. 음악 사이의 구조나 선호가 같다고 가정하지 않습니다.</p><ul className="mt-3 space-y-3"><li><a className="underline" target="_blank" rel="noopener noreferrer" href="https://academy.gugak.go.kr/open/open/lecture/detail.do?currentMenuId=900006007&openLectureSeq=1536&srchListType=SERIES&srchOpenCategorySeq=">국립국악원 · 장단맞춰, 쿵딱! ↗</a><p className="text-xs">굿거리장단과 자진모리장단을 소개하는 어린이용 교육 애니메이션입니다. 원본 영상과 활동지는 기관 사이트에서 확인해 주세요.</p></li><li><a className="underline" target="_blank" rel="noopener noreferrer" href="https://www.carnegiehall.org/Education/Programs/Music-Educators-Toolbox/1-Performing-and-Composing-Four-Beat-Patterns">Carnegie Hall · 네 박 패턴 연주와 만들기 ↗</a><p className="text-xs">일정한 박을 유지하는 역할과 리듬을 연주하는 역할을 나누는 초등 음악교육 사례를 참고했어요. 위 소리는 별도로 만든 예시이며 기관의 음원이나 활동지를 복제하지 않았어요. 성인 학습 효과를 검증한 자료는 아닙니다.</p></li></ul><p className="mt-3 text-xs opacity-70">외부 영상·악보·활동지는 복제하지 않습니다. 이 비교 제안은 Room Rubato가 작성했으며 기관 공동 개발을 뜻하지 않습니다.</p></aside>}
      <section className="mt-8 rounded-2xl bg-[#FEF1D0]/70 p-5"><h3 className="font-semibold">화면 밖에서 해보기</h3><p className="mt-2 leading-7">{lesson.activity}</p></section>
      <section className="mt-6 border-t border-[#0042AF]/15 pt-5"><h3 className="text-sm font-semibold">설명의 근거와 더 읽을 자료</h3><ul className="mt-2 space-y-2">{lesson.sources.map(s=><li key={s.url}><a className="inline-block py-2 text-sm text-[#0042AF] underline underline-offset-4" href={s.url} target="_blank" rel="noopener noreferrer">{s.title} ↗ <span className="sr-only">새 탭</span></a><span className="ml-2 text-xs text-[#010D6E]/60">{s.kind}</span></li>)}</ul><p className="mt-3 text-xs leading-5 text-[#010D6E]/65">출처를 바탕으로 Room Rubato가 만든 활동입니다. 원문 저자가 이 활동이나 결과를 검증한 것은 아닙니다. 자료 검토: 2026.11.11 · 콘텐츠 v{lesson.version}</p></section>
      <LessonBridges lesson={lesson} onOpen={open}/>
    </article> : <>
      {view==='explore'&&category==='전체'&&<StudyPaths journal={currentJournal} onOpen={open} ready={ready}/>}
      <div className="mb-5 flex flex-wrap gap-2" aria-label="분야 필터">{categories.map(c=><button key={c} className={`min-h-11 rounded-full px-4 text-sm ${category===c?'bg-[#010D6E]/10 font-semibold':'hover:bg-white/60'}`} aria-pressed={category===c} onClick={()=>setCategory(c)}>{c}</button>)}</div>
      {visible.length===0&&<p className="rounded-2xl bg-white/70 p-8 leading-7">{view==='saved'?'다시 보고 싶은 단서를 저장하면 여기 모여요.':'아직 기록이 없어요. 전체 탐색에서 관심 있는 단서 하나를 골라보세요.'}</p>}
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{visible.map(n=>{const e=currentJournal.entries[n.id];return <article key={n.id} className="flex flex-col overflow-hidden rounded-2xl border border-[#0042AF]/15 bg-white/80"><TasteStudyDiagram kind={n.diagram} labels={[n.a,n.b]}/><div className="flex flex-1 flex-col p-5"><p className="text-xs text-[#0042AF]">{n.category} · {e?.completedAt?'살펴봄':e?.before?'진행 중':'두 번 고르기'}</p><h2 className="mt-3 text-xl font-semibold">{n.title}</h2><p className="mt-2 text-sm leading-6">{n.subtitle}</p>{view==='record'&&e&&<div className="mt-4 border-l-2 border-[#0042AF]/30 pl-3 text-sm leading-6"><p>처음 {choices.find(c=>c.value===e.before)?.label||'미선택'} → 다시 {choices.find(c=>c.value===e.after)?.label||'미선택'}</p>{e.beforeSetting!==undefined&&e.afterSetting!==undefined&&e.beforeSetting!==e.afterSetting&&<p className="mt-1 text-xs">두 선택 때 도식 설정도 달랐어요 ({e.beforeSetting} → {e.afterSetting}).</p>}{e.memo&&<p className="mt-2 whitespace-pre-wrap break-words">{e.memo}</p>}</div>}<button disabled={!ready} className={`${button} mt-5 w-full bg-[#0042AF] text-white`} onClick={()=>open(n)}>{e?.completedAt?'다시 살펴보기':e?.before?'이어서 살펴보기':'직접 살펴보기'} →</button></div></article>;})}</div>
    </>}
    <section id="notebook-storage" aria-labelledby="notebook-storage-heading" className="mt-10 scroll-mt-28 border-t border-[#0042AF]/20 pt-6">
      <div className="flex flex-wrap items-center justify-between gap-3"><h2 id="notebook-storage-heading" className="text-lg font-semibold">저장·기록 관리</h2>{lesson&&<a href="#lesson-heading" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">활동으로 돌아가기 ↑</a>}</div>
    <p className="mt-4 text-xs leading-5 text-[#010D6E]/70">선택과 메모는 {authUser?'현재 계정별로 구분해':'게스트 기록으로'} <strong>이 브라우저에만</strong> 먼저 저장돼요. {cloudSyncEnabled&&authUser?'계정 저장은 아래에서 직접 선택할 수 있어요.':'다른 기기와 동기화되지 않아요.'} 사이트 데이터를 지우면 브라우저 기록이 사라져요. 기존 취향·성격 점수에 반영하지 않습니다.</p>
    {cloudSyncEnabled&&authUser&&ready&&<TasteJournalCloudSync key={owner} owner={owner} journal={currentJournal} onReplace={replaceFromCloud} onExport={exportNotes}/>}
    {ready&&hasRestoreBackup&&<div className="mt-3 rounded-xl bg-white/70 p-3 text-sm"><p>계정 기록을 불러오기 전의 사본을 이 브라우저에 보관 중이에요. 다음에 계정 기록을 불러오면 이 사본이 바뀌어요.</p><div className="mt-2 flex flex-wrap gap-2"><button className={button} onClick={exportRestoreBackup}>이전 브라우저 사본 내보내기</button><button className={button} onClick={clearRestoreBackup}>이전 브라우저 사본 지우기</button></div></div>}
      {lesson&&<button className={`${button} mt-4`} disabled={!ready||!Object.keys(currentJournal.entries).length} onClick={exportNotes}>기록 내보내기</button>}
    </section>
  </section>;
}

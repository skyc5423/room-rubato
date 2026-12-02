import type { Metadata } from 'next';
import { TasteNotebook } from '@/components/TasteNotebook';
import { tasteLessons } from '@/lib/taste-lessons';

type NotesProps = {searchParams:Promise<{lesson?:string|string[]}>};
const root = 'https://room-rubato.vercel.app';
function lookupLesson(value: string|string[]|undefined) {
  return typeof value === 'string' ? tasteLessons.find(lesson => lesson.id === value) : undefined;
}

export async function generateMetadata({ searchParams }: NotesProps): Promise<Metadata> {
  const lesson = lookupLesson((await searchParams).lesson);
  const title = lesson ? `${lesson.title} | Room Rubato` : '관찰실 · 취향 노트 | Room Rubato';
  const description = lesson
    ? `${lesson.subtitle} 로그인 없이 시작할 수 있어요.`
    : '명암, 간격, 공간을 직접 바꿔 보고 관찰 전후의 선택과 이유를 기록하는 여덟 가지 탐색.';
  const url = lesson ? `${root}/notes?${new URLSearchParams({lesson:lesson.id})}` : `${root}/notes`;
  return {
    title, description, alternates:{canonical:url},
    openGraph:{
      type:'website', locale:'ko_KR', siteName:'Room Rubato', url, title, description,
      images:[{url:'/artwork/room-sketch.jpg',width:1376,height:768,alt:'물건 열두 가지가 놓인 루바토의 방 그림'}],
    },
  };
}

export default async function NotesPage({searchParams}:NotesProps) {
  const lesson = lookupLesson((await searchParams).lesson);
  return <TasteNotebook initialLesson={lesson?.id}/>;
}

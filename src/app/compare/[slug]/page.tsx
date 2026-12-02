import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArtworkComparison } from '@/components/ArtworkComparison';
import { artworkComparisons } from '@/lib/artwork-comparisons';
import { artworkStudies } from '@/lib/artwork-studies';

const shareDetails = {
 'light-and-edges': {description:'주전자의 테두리와 물에 비친 건물을 번갈아 보세요. 빛은 어디에서 경계를 또렷하게 할까요?', imageId:'437853', width:599, height:447},
 'gaze-and-frame': {description:'잔으로 향하는 손과 꽃병 옆 인물을 번갈아 보세요. 두 그림에서 눈이 먼저 멈추는 곳은 어디인가요?', imageId:'436121', width:600, height:488},
} as const;

type ComparisonProps = {params:Promise<{slug:string}>};
export async function generateMetadata({params}:ComparisonProps):Promise<Metadata> {
 const {slug} = await params;
 const study = artworkComparisons.find(item => item.slug === slug);
 if(!study || !Object.hasOwn(shareDetails, study.slug))return {};
 const details = shareDetails[study.slug as keyof typeof shareDetails];
 const image = artworkStudies.find(work => work.id === details.imageId);
 const url = `https://room-rubato.vercel.app/compare/${study.slug}`;
 const title = `${study.title} | Room Rubato`;
 return {title, description:details.description, alternates:{canonical:url}, openGraph:{title,description:details.description,url,type:'article',locale:'ko_KR',siteName:'Room Rubato',...(image?{images:[{url:image.image,width:details.width,height:details.height,alt:image.alt}]}:{})}};
}
export function generateStaticParams() { return artworkComparisons.map(({slug})=>({slug})); }
export default async function ComparisonPage({params}:ComparisonProps) {
 const {slug}=await params;
 const study=artworkComparisons.find(item=>item.slug===slug);
 if(!study)notFound();
 return <ArtworkComparison key={study.slug} study={study}/>;
}

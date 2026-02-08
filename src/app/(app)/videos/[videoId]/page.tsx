'use client';

import { useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useDoc, useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { doc, collection, query, where, limit } from 'firebase/firestore';
import { Video, Subject } from '@/lib/types';

export default function VideoPlayerPage() {
  const { videoId } = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const firestore = useFirestore();

  const videoDocRef = useMemoFirebase(() => (firestore && videoId ? doc(firestore, 'videos', videoId as string) : null), [firestore, videoId]);
  const { data: video, isLoading: videoLoading } = useDoc<Video>(videoDocRef);

  const subjectsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'subjects') : null, [firestore]);
  const { data: subjects, isLoading: subjectsLoading } = useCollection<Subject>(subjectsQuery);
  const subjectMap = useMemo(() => subjects ? new Map(subjects.map(s => [s.id, s.name])) : new Map(), [subjects]);
  
  // Suggest videos from the same subject
  const suggestedVideosQuery = useMemoFirebase(() => {
    if (!firestore || !video) return null;
    return query(
        collection(firestore, 'videos'), 
        where('subjectId', '==', video.subjectId),
        limit(11) // Fetch up to 11 to have enough suggestions after filtering current video
    );
  }, [firestore, video]);

  const { data: videosFromSubject, isLoading: suggestedVideosLoading } = useCollection<Video>(suggestedVideosQuery);

  const suggestedVideos = useMemo(() => {
    if (!videosFromSubject) return [];
    // Filter out the currently playing video and take the first 10
    return videosFromSubject.filter(v => v.id !== videoId).slice(0, 10);
  }, [videosFromSubject, videoId]);
  
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);
  
  const isLoading = authLoading || videoLoading || subjectsLoading || (!!video && suggestedVideosLoading);

  const renderContent = () => {
    if (isLoading || !user) {
        return (
            <div className="flex-1 p-4 sm:p-6 lg:p-8 flex flex-col lg:flex-row gap-8 max-w-screen-xl mx-auto w-full">
                <div className="lg:w-2/3 xl:w-3/4">
                    <Skeleton className="w-full aspect-video rounded-lg" />
                    <Skeleton className="h-8 w-3/4 mt-4" />
                    <Skeleton className="h-6 w-1/4 mt-2" />
                </div>
                <div className="lg:w-1/3 xl:w-1/4 space-y-4">
                    <Skeleton className="h-6 w-1/2" />
                    {[...Array(5)].map((_, i) => (
                         <div key={i} className="flex gap-4">
                            <Skeleton className="h-[90px] w-40" />
                            <div className="flex-1 space-y-2">
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-4 w-3/4" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        )
    }

    if (!video) {
        return (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-white">
            <h2 className="text-2xl font-bold">Video not found</h2>
            <p className="text-muted-foreground mt-2">This video may have been moved or deleted.</p>
            <Button onClick={() => router.back()} variant="secondary" className="mt-6">
                <ArrowLeft className="mr-2 h-4 w-4" /> Go Back
            </Button>
          </div>
        );
    }

    return (
        <div className="flex flex-col lg:flex-row gap-8 max-w-screen-xl mx-auto w-full">
            <main className="w-full lg:w-2/3 xl:w-3/4">
                <div className="aspect-video rounded-lg overflow-hidden shadow-2xl bg-black">
                    {video.youtubeId && (
                    <iframe
                        className="w-full h-full"
                        src={`https://www.youtube.com/embed/${video.youtubeId}?autoplay=1&rel=0&modestbranding=1`}
                        title={video.title}
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                    ></iframe>
                    )}
                </div>
                <h1 className="text-xl sm:text-2xl font-bold mt-4">{video.title}</h1>
                <p className="text-sm text-blue-400 mt-1 font-medium">{subjectMap.get(video.subjectId) ?? 'N/A'}</p>
                {video.description && <p className="text-foreground/70 mt-4 text-sm">{video.description}</p>}
            </main>
            <aside className="w-full lg:w-1/3 xl:w-1/4">
                <h2 className="text-lg font-semibold mb-4">Suggested Videos</h2>
                <div className="space-y-3 max-h-[calc(100vh-10rem)] overflow-y-auto pr-2 -mr-2">
                    {suggestedVideos.map(suggested => (
                        <Link href={`/videos/${suggested.id}`} key={suggested.id} className="block group">
                            <div className="flex gap-3 p-1 rounded-lg hover:bg-zinc-800 transition-colors">
                                <div className="w-40 h-[90px] relative flex-shrink-0 rounded-md overflow-hidden">
                                    {suggested.thumbnailUrl && (
                                    <Image
                                        src={suggested.thumbnailUrl}
                                        alt={suggested.title}
                                        fill
                                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                                    />
                                    )}
                                </div>
                                <div className="overflow-hidden">
                                    <h3 className="font-semibold text-sm leading-snug text-gray-100 group-hover:text-white line-clamp-2">{suggested.title}</h3>
                                    <p className="text-xs text-muted-foreground mt-1">{subjectMap.get(suggested.subjectId) ?? 'N/A'}</p>
                                    {suggested.duration && (
                                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-1">
                                            <Clock className="h-3 w-3" />
                                            <span>{suggested.duration}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </Link>
                    ))}
                    {suggestedVideos.length === 0 && <p className="text-sm text-muted-foreground">No other videos in this subject yet.</p>}
                </div>
            </aside>
        </div>
    )
  }

  return (
    <div className="flex-1 flex items-start bg-zinc-950 text-gray-200 p-4 sm:p-6 lg:p-8">
       {renderContent()}
    </div>
  );
}


'use client';

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { videosData, type Video } from '@/lib/videos-data';
import { useAuth } from '@/hooks/use-auth';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function VideoPlayerPage() {
  const { videoId } = useParams();
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  const video = videosData.find(v => v.id === videoId);
  const suggestedVideos = videosData.filter(v => v.id !== videoId).slice(0, 10); // Suggest up to 10 other videos

  if (loading || !user) {
    return (
        <div className="flex-1 p-4 sm:p-6 lg:p-8 flex flex-col lg:flex-row gap-8">
            <div className="lg:w-2/3 xl:w-3/4">
                <Skeleton className="w-full aspect-video rounded-lg" />
                <Skeleton className="h-8 w-3/4 mt-4" />
            </div>
            <div className="lg:w-1/3 xl:w-1/4 space-y-4">
                <Skeleton className="h-6 w-1/2" />
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
            </div>
        </div>
    )
  }

  if (!video) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
        <h2 className="text-2xl font-bold">Video not found</h2>
        <p className="text-muted-foreground mt-2">This video may have been moved or deleted.</p>
        <Button onClick={() => router.back()} className="mt-6">
            <ArrowLeft className="mr-2 h-4 w-4" /> Go Back
        </Button>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
       <div className="p-4 sm:p-6 lg:p-8 flex flex-col lg:flex-row gap-8">
            <div className="w-full lg:w-2/3 xl:w-3/4">
                <div className="aspect-video rounded-lg overflow-hidden shadow-lg bg-black">
                     {video.youtubeId && (
                        <iframe
                            className="w-full h-full"
                            src={`https://www.youtube.com/embed/${video.youtubeId}?autoplay=1&rel=0`}
                            title={video.title}
                            frameBorder="0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            allowFullScreen
                        ></iframe>
                     )}
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold font-headline mt-4">{video.title}</h1>
                <p className="text-muted-foreground mt-1">{video.subjectName}</p>
            </div>
            <aside className="w-full lg:w-1/3 xl:w-1/4">
                <h2 className="text-xl font-semibold mb-4">Suggested Videos</h2>
                <div className="space-y-4 max-h-[80vh] overflow-y-auto">
                    {suggestedVideos.map(suggested => (
                        <Link href={`/videos/${suggested.id}`} key={suggested.id} className="block group">
                            <div className="flex gap-4 p-2 rounded-lg hover:bg-muted/50 transition-colors">
                                <div className="w-32 h-20 relative flex-shrink-0 rounded-md overflow-hidden">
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
                                    <h3 className="font-semibold text-sm leading-snug truncate group-hover:text-primary">{suggested.title}</h3>
                                    <p className="text-xs text-muted-foreground mt-1">{suggested.subjectName}</p>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </aside>
       </div>
    </div>
  );
}

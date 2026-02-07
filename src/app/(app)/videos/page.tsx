'use client';

import { useState, useMemo } from 'react';
import Image from 'next/image';
import { PageHeader } from '@/components/page-header';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Search, Play, Clock } from 'lucide-react';
import { VideoPlayerDialog } from '@/components/video-player-dialog';
import { useAuth } from '@/hooks/use-auth';
import { LoginDialog } from '@/components/auth/login-dialog';
import { Skeleton } from '@/components/ui/skeleton';

const getYouTubeId = (url: string): string | null => {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return (match && match[2] && match[2].length === 11) ? match[2] : null;
};

type Video = {
  id: string;
  title: string;
  youtubeUrl: string;
  youtubeId?: string | null;
  thumbnailUrl?: string;
  subjectName?: string;
  duration: string;
};

const videosData: Omit<Video, 'youtubeId' | 'thumbnailUrl'>[] = [
  {
    id: '1',
    title: 'Functions in C++ in 1 Shot',
    youtubeUrl: 'https://www.youtube.com/watch?v=mlIUKyZIUUU',
    subjectName: 'CSE',
    duration: '1:30:00'
  },
  {
    id: '2',
    title: 'Introduction to DBMS',
    youtubeUrl: 'https://www.youtube.com/watch?v=T1fkvT1uPj8',
    subjectName: 'CSE',
    duration: '25:10'
  },
  {
    id: '3',
    title: 'L-1 | Introduction to Operating System',
    youtubeUrl: 'https://www.youtube.com/watch?v=UmnCZ7-9yDY',
    subjectName: 'CSE',
    duration: '45:55'
  },
  {
    id: '4',
    title: 'What is SOFTWARE ENGINEERING?',
    youtubeUrl: 'https://www.youtube.com/watch?v=xw_OuOhjauw',
    subjectName: 'CSE',
    duration: '15:20'
  },
  {
    id: '5',
    title: 'Introduction to Object Oriented Programming',
    youtubeUrl: 'https://www.youtube.com/watch?v=9kuynHcM3UA',
    subjectName: 'CSE',
    duration: '35:45'
  },
  {
    id: '6',
    title: 'DAA One Shot Video',
    youtubeUrl: 'https://www.youtube.com/watch?v=z6DY_YSdyww',
    subjectName: 'CSE',
    duration: '5:30:00'
  },
  {
    id: '7',
    title: 'Complete C Programming',
    youtubeUrl: 'https://www.youtube.com/watch?v=irqbmMNs2Bo',
    subjectName: 'CSE',
    duration: '10:00:00'
  },
  {
    id: '8',
    title: 'Complete DBMS One Shot Video',
    youtubeUrl: 'https://www.youtube.com/watch?v=YRnjGeQbsHQ',
    subjectName: 'CSE',
    duration: '5:02:49'
  }
];

export default function VideosPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const { user, loading: authLoading } = useAuth();
  const [showLoginDialog, setShowLoginDialog] = useState(false);

  const isLoading = authLoading;

  const processedVideos = useMemo((): Video[] => {
    return videosData.map(video => {
      const youtubeId = getYouTubeId(video.youtubeUrl);
      return {
        ...video,
        youtubeId,
        thumbnailUrl: youtubeId ? `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg` : undefined,
      };
    });
  }, []);

  const filteredVideos = processedVideos.filter(video => {
    return video.title.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const handlePlayVideo = (video: Video) => {
    if (user) {
      setSelectedVideo(video);
    } else {
      setShowLoginDialog(true);
    }
  };

  return (
    <>
      <LoginDialog open={showLoginDialog} onOpenChange={setShowLoginDialog} />
      {selectedVideo && selectedVideo.youtubeId && (
        <VideoPlayerDialog
          open={!!selectedVideo}
          onOpenChange={(open) => !open && setSelectedVideo(null)}
          title={selectedVideo.title}
          youtubeId={selectedVideo.youtubeId}
        />
      )}
      <PageHeader
        title="Video Lectures"
        description="Curated video content to supplement your learning."
      />
      <div className="flex-1 overflow-auto">
        <div className="p-4 sm:p-6 lg:p-8">
            <div className="flex flex-col md:flex-row gap-4 mb-8">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                        placeholder="Search videos by title..."
                        className="pl-10"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {[...Array(6)].map((_, i) => (
                  <Card key={i} className="flex flex-col overflow-hidden rounded-lg">
                    <CardHeader className="p-0 relative">
                       <Skeleton className="aspect-video w-full" />
                    </CardHeader>
                    <CardContent className="p-4 flex-grow space-y-2">
                       <Skeleton className="h-4 w-1/4" />
                       <Skeleton className="h-6 w-3/4" />
                       <Skeleton className="h-4 w-full" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : filteredVideos.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                    {filteredVideos.map(video => (
                        <Card key={video.id} className="flex flex-col overflow-hidden rounded-lg border-2 border-transparent transition-all duration-300 hover:shadow-primary/20 hover:shadow-2xl hover:border-primary hover:-translate-y-2 group cursor-pointer" onClick={() => handlePlayVideo(video)}>
                            <CardHeader className="p-0 relative">
                                {video.thumbnailUrl ? (
                                    <div className="aspect-video overflow-hidden">
                                        <Image
                                          src={video.thumbnailUrl}
                                          alt={video.title}
                                          width={600}
                                          height={338}
                                          className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-105"
                                        />
                                    </div>
                                ) : (
                                  <div className="aspect-video bg-muted flex items-center justify-center">
                                    <Play className="h-12 w-12 text-muted-foreground" />
                                  </div>
                                )}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent flex items-center justify-center">
                                    <div className="bg-white/90 rounded-full h-16 w-16 flex items-center justify-center shadow-lg transition-transform group-hover:scale-110 backdrop-blur-sm">
                                        <Play className="h-8 w-8 text-primary fill-primary ml-1" />
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="p-4 flex-grow flex flex-col bg-card">
                                <div className="flex justify-between items-center mb-3">
                                    <Badge variant="secondary" className="w-fit">{video.subjectName}</Badge>
                                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                        <Clock className="h-3 w-3" />
                                        <span>{video.duration}</span>
                                    </div>
                                </div>
                                <CardTitle className="text-lg font-headline leading-tight flex-grow">{video.title}</CardTitle>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="text-center py-16">
                    <Play className="mx-auto h-12 w-12 text-muted-foreground" />
                    <h2 className="mt-4 text-xl font-semibold">No Videos Found</h2>
                    <p className="mt-2 text-muted-foreground">
                        {searchTerm ? `Your search for "${searchTerm}" did not return any videos.` : 'There are no videos available at the moment.'} 
                    </p>
                </div>
            )}
        </div>
      </div>
    </>
  );
}

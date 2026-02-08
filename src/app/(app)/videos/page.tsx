'use client';

import { useState, useMemo } from 'react';
import Image from 'next/image';
import { PageHeader } from '@/components/page-header';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Search, Play, Clock, PlusCircle } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { LoginDialog } from '@/components/auth/login-dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Video, Subject, Semester } from '@/lib/types';
import { VideoPlayerDialog } from '@/components/video-player-dialog';
import { Button } from '@/components/ui/button';
import { VideoFormDialog } from '@/components/admin/video-dialog';

export default function VideosPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const { user, loading: authLoading, profile } = useAuth();
  const [showLoginDialog, setShowLoginDialog] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [showVideoForm, setShowVideoForm] = useState(false);

  const firestore = useFirestore();

  const videosQuery = useMemoFirebase(() => (firestore ? query(collection(firestore, 'videos'), orderBy('createdAt', 'desc')) : null), [firestore]);
  const { data: videos, isLoading: videosLoading } = useCollection<Video>(videosQuery);

  const subjectsQuery = useMemoFirebase(() => (firestore ? collection(firestore, 'subjects') : null), [firestore]);
  const { data: subjects, isLoading: subjectsLoading } = useCollection<Subject>(subjectsQuery);
  const subjectMap = useMemo(() => subjects ? new Map(subjects.map(s => [s.id, s.name])) : new Map(), [subjects]);
  
  const semestersQuery = useMemoFirebase(() => (firestore ? collection(firestore, 'semesters') : null), [firestore]);
  const { data: semesters, isLoading: semestersLoading } = useCollection<Semester>(semestersQuery);
  const semesterMap = useMemo(() => semesters ? new Map(semesters.map(s => [s.id, s.name])) : new Map(), [semesters]);

  const isLoading = authLoading || videosLoading || subjectsLoading || semestersLoading;

  const filteredVideos = useMemo(() => {
    return videos?.filter(video => {
      return video.title.toLowerCase().includes(searchTerm.toLowerCase());
    }) ?? [];
  }, [videos, searchTerm]);

  const handleVideoClick = (video: Video) => {
    if (!user) {
      setShowLoginDialog(true);
    } else {
      setSelectedVideo(video);
    }
  };

  return (
    <>
      <LoginDialog open={showLoginDialog} onOpenChange={setShowLoginDialog} />
      <VideoPlayerDialog
        open={!!selectedVideo}
        onOpenChange={(open) => !open && setSelectedVideo(null)}
        title={selectedVideo?.title || ''}
        youtubeId={selectedVideo?.youtubeId || ''}
      />

      {profile?.role === 'admin' && (
        <VideoFormDialog 
          isOpen={showVideoForm}
          onOpenChange={setShowVideoForm}
          semesters={semesters ?? []}
          subjects={subjects ?? []}
        />
      )}

      <PageHeader
        title="Video Lectures"
        description="Curated video content to supplement your learning."
      >
        {profile?.role === 'admin' && (
          <Button onClick={() => setShowVideoForm(true)}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Video
          </Button>
        )}
      </PageHeader>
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
                      <Card 
                        key={video.id} 
                        onClick={() => handleVideoClick(video)}
                        className="flex flex-col overflow-hidden rounded-lg border-2 border-transparent transition-all duration-300 hover:shadow-primary/20 hover:shadow-2xl hover:border-primary hover:-translate-y-2 group cursor-pointer h-full"
                      >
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
                              <div className="flex justify-between items-start mb-3 gap-2">
                                  <div className="flex flex-wrap gap-2">
                                    <Badge variant="outline">{semesterMap.get(video.semesterId) ?? 'N/A'}</Badge>
                                    <Badge variant="secondary">{subjectMap.get(video.subjectId) ?? 'N/A'}</Badge>
                                  </div>
                                  {video.duration && (
                                    <div className="flex items-center gap-1 text-xs text-muted-foreground flex-shrink-0">
                                        <Clock className="h-3 w-3" />
                                        <span>{video.duration}</span>
                                    </div>
                                  )}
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

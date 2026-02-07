'use client';

import { useState } from 'react';
import Image from 'next/image';
import { PageHeader } from '@/components/page-header';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Search, Play, Clock } from 'lucide-react';
import { VideoPlayerDialog } from '@/components/video-player-dialog';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useAuth } from '@/hooks/use-auth';
import { LoginDialog } from '@/components/auth/login-dialog';

const videos = [
  {
    id: 1,
    title: 'Calculus: Derivatives Explained',
    description: 'A complete guide to understanding derivatives in calculus.',
    category: 'Maths',
    youtubeId: 'N2Y2E_G2A2E',
    duration: '15:23',
    thumbnailId: 'video-thumb-math',
  },
  {
    id: 2,
    title: 'C++: Understanding Pointers',
    description: 'An in-depth explanation of pointers, memory, and addresses.',
    category: 'CSE',
    youtubeId: '6pmWTC0uB9Y',
    duration: '25:45',
    thumbnailId: 'video-thumb-cse',
  },
  {
    id: 3,
    title: 'Physics: Newton\'s Laws of Motion',
    description: 'Discover the three fundamental laws of motion.',
    category: 'Physics',
    youtubeId: 'kKKM8Y-u7ds',
    duration: '12:10',
    thumbnailId: 'video-thumb-physics',
  },
  {
    id: 4,
    title: 'Mechanical Eng: Thermodynamics',
    description: 'Learn the basic principles of thermodynamics and energy.',
    category: 'Mechanical',
    youtubeId: 'GTj3q3fP-FE',
    duration: '18:55',
    thumbnailId: 'video-thumb-mech',
  },
];

type Video = (typeof videos)[0] & { thumbnail?: (typeof PlaceHolderImages)[0] };

export default function VideosPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('All');
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const { user } = useAuth();
  const [showLoginDialog, setShowLoginDialog] = useState(false);

  const categories = ['All', 'CSE', 'Mechanical', 'Maths', 'Physics'];

  const filteredVideos = videos.filter(video => {
    const matchesCategory = category === 'All' || video.category === category;
    const matchesSearch = video.title.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  }).map(v => {
    const thumbnail = PlaceHolderImages.find(img => img.id === v.thumbnailId);
    return { ...v, thumbnail };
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
      {selectedVideo && (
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
                <Tabs value={category} onValueChange={setCategory} className="w-full md:w-auto">
                    <TabsList className="grid w-full grid-cols-3 sm:grid-cols-5 md:w-auto md:grid-cols-none md:flex">
                        {categories.map(cat => (
                             <TabsTrigger key={cat} value={cat}>{cat}</TabsTrigger>
                        ))}
                    </TabsList>
                </Tabs>
            </div>

            {filteredVideos.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                    {filteredVideos.map(video => (
                        <Card key={video.id} className="flex flex-col overflow-hidden rounded-lg border-2 border-transparent transition-all duration-300 hover:shadow-primary/20 hover:shadow-2xl hover:border-primary hover:-translate-y-2 group cursor-pointer" onClick={() => handlePlayVideo(video)}>
                            <CardHeader className="p-0 relative">
                                {video.thumbnail && (
                                    <div className="aspect-video overflow-hidden">
                                        <Image
                                          src={video.thumbnail.imageUrl}
                                          alt={video.thumbnail.description}
                                          width={600}
                                          height={338}
                                          className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-105"
                                          data-ai-hint={video.thumbnail.imageHint}
                                        />
                                    </div>
                                )}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent flex items-center justify-center">
                                    <div className="bg-white/90 rounded-full h-16 w-16 flex items-center justify-center shadow-lg transition-transform group-hover:scale-110 backdrop-blur-sm">
                                        <Play className="h-8 w-8 text-primary fill-primary ml-1" />
                                    </div>
                                </div>
                                <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded-md flex items-center gap-1">
                                    <Clock className="h-3 w-3" />
                                    <span>{video.duration}</span>
                                </div>
                            </CardHeader>
                            <CardContent className="p-4 flex-grow flex flex-col bg-card">
                                <Badge variant="secondary" className="w-fit mb-3">{video.category}</Badge>
                                <CardTitle className="text-lg font-headline leading-tight flex-grow">{video.title}</CardTitle>
                                <p className="text-muted-foreground text-sm mt-1">{video.description}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="text-center py-16">
                    <Play className="mx-auto h-12 w-12 text-muted-foreground" />
                    <h2 className="mt-4 text-xl font-semibold">No Videos Found</h2>
                    <p className="mt-2 text-muted-foreground">
                        {searchTerm ? `Your search for "${searchTerm}" ` : 'There are no videos '} 
                        in the "{category}" category.
                    </p>
                </div>
            )}
        </div>
      </div>
    </>
  );
}

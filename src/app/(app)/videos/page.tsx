'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/page-header';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Search, PlayCircle } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { LoginDialog } from '@/components/auth/login-dialog';

const videos = [
  {
    id: 1,
    title: 'Calculus: Derivatives Explained',
    description: 'A video lecture covering the core concepts of derivatives.',
    level: 'Beginner',
    category: 'Math',
    videoUrl: '#',
  },
  {
    id: 2,
    title: 'C++: Understanding Pointers',
    description: 'An in-depth explanation of pointers in C++ for intermediate programmers.',
    level: 'Medium',
    category: 'CSE',
    videoUrl: '#',
  },
  {
    id: 3,
    title: 'Physics: Newtons Laws of Motion',
    description: 'A visual explanation of Newton\'s three laws of motion with examples.',
    level: 'Beginner',
    category: 'Science',
    videoUrl: '#',
  },
  {
    id: 4,
    title: 'Civil Eng: Bridge Design Basics',
    description: 'Introduction to the fundamental principles of bridge engineering and design.',
    level: 'Beginner',
    category: 'Engineering',
    videoUrl: '#',
  },
  
];

export default function VideosPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('All');
  const { user } = useAuth();
  const [showLoginDialog, setShowLoginDialog] = useState(false);

  const categories = ['All', 'Math', 'Science', 'CSE', 'Engineering', 'Humanities'];

  const filteredVideos = videos.filter(video => {
    const matchesCategory = category === 'All' || video.category === category;
    const matchesSearch = video.title.toLowerCase().includes(searchTerm.toLowerCase()) || video.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleWatchVideo = (videoUrl: string) => {
    if (user) {
      window.open(videoUrl, '_blank', 'noopener,noreferrer');
    } else {
      setShowLoginDialog(true);
    }
  };

  return (
    <>
      <LoginDialog open={showLoginDialog} onOpenChange={setShowLoginDialog} />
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
                        placeholder="Search videos by title or description..."
                        className="pl-10"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <Tabs value={category} onValueChange={setCategory} className="w-full md:w-auto">
                    <TabsList className="grid w-full grid-cols-3 sm:grid-cols-6 md:w-auto md:grid-cols-none md:flex">
                        {categories.map(cat => (
                             <TabsTrigger key={cat} value={cat}>{cat}</TabsTrigger>
                        ))}
                    </TabsList>
                </Tabs>
            </div>

            {filteredVideos.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filteredVideos.map(video => (
                        <Card key={video.id} className="flex flex-col transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                            <CardHeader>
                                <div className="flex justify-between items-start gap-2">
                                    <CardTitle className="text-xl font-headline">{video.title}</CardTitle>
                                    <Badge 
                                        variant={
                                            video.level === 'Beginner' ? 'secondary' :
                                            video.level === 'Medium' ? 'default' : 'destructive'
                                        }
                                        className="whitespace-nowrap flex-shrink-0"
                                    >
                                        {video.level}
                                    </Badge>
                                </div>
                                <CardDescription className="!mt-2 text-accent font-semibold">{video.category}</CardDescription>
                            </CardHeader>
                            <CardContent className="flex-grow">
                                <p className="text-muted-foreground text-sm">{video.description}</p>
                            </CardContent>
                            <CardFooter>
                                <Button onClick={() => handleWatchVideo(video.videoUrl)} className="w-full font-semibold">
                                    Watch Video <PlayCircle className="ml-2 h-4 w-4" />
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="text-center py-16">
                    <PlayCircle className="mx-auto h-12 w-12 text-muted-foreground" />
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

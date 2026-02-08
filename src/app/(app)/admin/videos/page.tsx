'use client';
import { useState, useMemo } from 'react';
import Image from 'next/image';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, where } from 'firebase/firestore';
import { Video, Subject, Semester } from '@/lib/types';
import { PlusCircle, Edit, Trash2, Play, Clock, Search } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { VideoFormDialog } from '@/components/admin/video-dialog';
import { DeleteDialog } from '@/components/admin/delete-dialog';
import { deleteDoc, doc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Input } from '@/components/ui/input';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';

export default function VideosPage() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSemesterId, setSelectedSemesterId] = useState('all');
  const [selectedSubjectId, setSelectedSubjectId] = useState('all');

  const firestore = useFirestore();
  const { toast } = useToast();

  const videosQuery = useMemoFirebase(() => (firestore ? query(collection(firestore, 'videos'), orderBy('createdAt', 'desc')) : null), [firestore]);
  const { data: videos, isLoading: videosLoading } = useCollection<Video>(videosQuery);

  const subjectsQuery = useMemoFirebase(() => (firestore ? collection(firestore, 'subjects') : null), [firestore]);
  const { data: subjects, isLoading: subjectsLoading } = useCollection<Subject>(subjectsQuery);
  
  const semestersQuery = useMemoFirebase(() => (firestore ? collection(firestore, 'semesters') : null), [firestore]);
  const { data: semesters, isLoading: semestersLoading } = useCollection<Semester>(semestersQuery);

  const isLoading = videosLoading || subjectsLoading || semestersLoading;

  const subjectMap = useMemo(() => subjects ? new Map(subjects.map(s => [s.id, s])) : new Map(), [subjects]);
  const semesterMap = useMemo(() => semesters ? new Map(semesters.map(s => [s.id, s.name])) : new Map(), [semesters]);

  const filteredSubjects = useMemo(() => {
    if (!subjects) return [];
    if (selectedSemesterId === 'all') return subjects;
    return subjects.filter(s => s.semesterId === selectedSemesterId);
  }, [subjects, selectedSemesterId]);

  const filteredVideos = useMemo(() => {
    return videos?.filter(video => {
      const subject = subjectMap.get(video.subjectId);
      const matchesSearch = video.title.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesSemester = selectedSemesterId === 'all' || video.semesterId === selectedSemesterId;
      const matchesSubject = selectedSubjectId === 'all' || video.subjectId === selectedSubjectId;
      return matchesSearch && matchesSemester && matchesSubject;
    }) ?? [];
  }, [videos, searchTerm, selectedSemesterId, selectedSubjectId, subjectMap]);

  const handleEdit = (video: Video) => {
    setSelectedVideo(video);
    setIsFormOpen(true);
  };

  const handleDelete = (video: Video) => {
    setSelectedVideo(video);
    setIsDeleteDialogOpen(true);
  };
  
  const confirmDelete = async () => {
    if (!firestore || !selectedVideo) return;
    const videoDocRef = doc(firestore, 'videos', selectedVideo.id);
    deleteDoc(videoDocRef)
      .then(() => {
        toast({ title: 'Success', description: 'Video deleted successfully.' });
      })
      .catch(() => {
        const permissionError = new FirestorePermissionError({
          path: videoDocRef.path,
          operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
      })
      .finally(() => {
        setIsDeleteDialogOpen(false);
        setSelectedVideo(null);
      });
  };
  
  const formatDate = (timestamp: any) => {
    if (!timestamp || !timestamp.toDate) return 'N/A';
    return timestamp.toDate().toLocaleDateString();
  };

  return (
    <>
      <VideoFormDialog
        isOpen={isFormOpen}
        onOpenChange={(open) => {
          setIsFormOpen(open);
          if (!open) setSelectedVideo(null);
        }}
        video={selectedVideo}
        semesters={semesters ?? []}
        subjects={subjects ?? []}
      />
      <DeleteDialog 
        isOpen={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={confirmDelete}
        title="Delete Video"
        description="Are you sure you want to delete this video? This action cannot be undone."
      />
      <PageHeader
        title="Manage Videos"
        description="Add, edit, and delete video lectures."
      >
        <Button onClick={() => setIsFormOpen(true)}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Video
        </Button>
      </PageHeader>
      <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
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
          <Select value={selectedSemesterId} onValueChange={setSelectedSemesterId}>
            <SelectTrigger className="w-full md:w-[180px]">
              <SelectValue placeholder="Filter by Semester" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Semesters</SelectItem>
              {semesters?.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={selectedSubjectId} onValueChange={setSelectedSubjectId} disabled={!filteredSubjects.length}>
            <SelectTrigger className="w-full md:w-[180px]">
              <SelectValue placeholder="Filter by Subject" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Subjects</SelectItem>
              {filteredSubjects.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <Skeleton key={i} className="h-64 w-full" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredVideos.map((video) => (
              <Card key={video.id} className="flex flex-col overflow-hidden">
                <CardHeader className="p-0 relative">
                  <div className="aspect-video bg-muted flex items-center justify-center">
                    {video.thumbnailUrl ? (
                      <Image src={video.thumbnailUrl} alt={video.title} layout="fill" objectFit="cover" />
                    ) : (
                      <Play className="h-12 w-12 text-muted-foreground" />
                    )}
                  </div>
                </CardHeader>
                <CardContent className="p-4 flex-grow flex flex-col">
                  <CardTitle className="text-base font-semibold leading-snug flex-grow mb-2">{video.title}</CardTitle>
                  <div className="text-xs text-muted-foreground space-y-1">
                    <p><strong>Semester:</strong> {semesterMap.get(video.semesterId) ?? 'N/A'}</p>
                    <p><strong>Subject:</strong> {subjectMap.get(video.subjectId)?.name ?? 'N/A'}</p>
                    <p><strong>Duration:</strong> {video.duration ?? 'N/A'}</p>
                    <p><strong>Added:</strong> {formatDate(video.createdAt)}</p>
                  </div>
                </CardContent>
                <div className="flex justify-end gap-2 p-2 border-t bg-muted/50">
                   <Button variant="ghost" size="icon" onClick={() => handleEdit(video)}>
                        <Edit className="h-4 w-4" />
                   </Button>
                   <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDelete(video)}>
                        <Trash2 className="h-4 w-4" />
                   </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
        {!isLoading && filteredVideos.length === 0 && (
            <div className="text-center py-16">
                <h2 className="text-xl font-semibold">No Videos Found</h2>
                <p className="mt-2 text-muted-foreground">Your search or filter criteria returned no results.</p>
            </div>
        )}
      </div>
    </>
  );
}

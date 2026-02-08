'use client';
import { useEffect, useState, useMemo } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import Image from 'next/image';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc, setDoc, serverTimestamp, query, updateDoc, deleteDoc, orderBy } from 'firebase/firestore';
import { Semester, Subject, Video } from '@/lib/types';
import { Loader2, Youtube, Edit, Trash2, PlusCircle, Play } from 'lucide-react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { getYouTubeId } from '@/lib/videos-data';
import { Skeleton } from '@/components/ui/skeleton';
import { DeleteDialog } from '@/components/admin/delete-dialog';

const formSchema = z.object({
  title: z.string().min(5, { message: 'Title must be at least 5 characters.' }),
  semesterId: z.string({ required_error: 'Please select a semester.' }),
  subjectId: z.string({ required_error: 'Please select a subject.' }),
  youtubeUrl: z.string().url({ message: 'Please enter a valid YouTube URL.' }).refine(url => getYouTubeId(url), { message: 'Please use a valid YouTube embed URL (e.g., https://www.youtube.com/embed/VIDEO_ID).' }),
  duration: z.string().optional(),
  description: z.string().optional(),
});
type FormData = z.infer<typeof formSchema>;

export default function ManageVideosPage() {
  const { firestore } = useFirebase();
  const { toast } = useToast();
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [videoToDelete, setVideoToDelete] = useState<Video | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const isEditMode = !!selectedVideo;

  const {
    register,
    handleSubmit,
    reset,
    control,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      youtubeUrl: '',
      duration: '',
      description: '',
    }
  });

  const youtubeUrl = watch('youtubeUrl');
  const youtubeId = getYouTubeId(youtubeUrl);
  const thumbnailUrl = youtubeId ? `https://img.youtube.com/vi/${youtubeId}/mqdefault.jpg` : null;

  const videosQuery = useMemoFirebase(() => (firestore ? query(collection(firestore, 'videos'), orderBy('createdAt', 'desc')) : null), [firestore]);
  const { data: videos, isLoading: videosLoading } = useCollection<Video>(videosQuery);

  const semestersQuery = useMemoFirebase(() => (firestore ? query(collection(firestore, 'semesters')) : null), [firestore]);
  const { data: semesters, isLoading: semestersLoading } = useCollection<Semester>(semestersQuery);
  
  const subjectsQuery = useMemoFirebase(() => (firestore ? collection(firestore, 'subjects') : null), [firestore]);
  const { data: subjects, isLoading: subjectsLoading } = useCollection<Subject>(subjectsQuery);
  const subjectMap = useMemo(() => subjects ? new Map(subjects.map(s => [s.id, s.name])) : new Map(), [subjects]);
  
  const selectedSemesterId = watch('semesterId');
  const [filteredSubjects, setFilteredSubjects] = useState<Subject[]>([]);

  const isLoading = videosLoading || semestersLoading || subjectsLoading;

  useEffect(() => {
    if (selectedVideo) {
      reset(selectedVideo);
    } else {
       reset({
        title: '',
        semesterId: undefined,
        subjectId: undefined,
        youtubeUrl: '',
        duration: '',
        description: '',
      });
    }
  }, [selectedVideo, reset]);

  useEffect(() => {
    if (selectedSemesterId && subjects) {
      setFilteredSubjects(subjects.filter(s => s.semesterId === selectedSemesterId));
      const currentSubjectId = watch('subjectId');
      if (currentSubjectId && !subjects.some(s => s.id === currentSubjectId && s.semesterId === selectedSemesterId)) {
        setValue('subjectId', '');
      }
    } else {
      setFilteredSubjects([]);
    }
  }, [selectedSemesterId, subjects, watch, setValue]);

  const onSubmit = async (data: FormData) => {
    if (!firestore) return;
    
    const youtubeId = getYouTubeId(data.youtubeUrl);
    if (!youtubeId) {
        toast({ title: "Error", description: "Invalid YouTube URL provided.", variant: "destructive" });
        return;
    }
    
    const videoDataPayload = {
      title: data.title,
      semesterId: data.semesterId,
      subjectId: data.subjectId,
      youtubeUrl: data.youtubeUrl,
      youtubeId: youtubeId,
      thumbnailUrl: `https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg`,
      duration: data.duration ?? '',
      description: data.description ?? '',
    };
    
    if (isEditMode && selectedVideo) {
      const videoDocRef = doc(firestore, 'videos', selectedVideo.id);
      updateDoc(videoDocRef, videoDataPayload)
        .then(() => {
          toast({ title: 'Success', description: 'Video updated successfully.' });
          setSelectedVideo(null);
        })
        .catch(() => {
          const permissionError = new FirestorePermissionError({
            path: videoDocRef.path,
            operation: 'update',
            requestResourceData: videoDataPayload,
          });
          errorEmitter.emit('permission-error', permissionError);
        });

    } else {
      const videoCollection = collection(firestore, 'videos');
      const newVideoRef = doc(videoCollection);
      const newVideoData = { ...videoDataPayload, id: newVideoRef.id, createdAt: serverTimestamp() };

      setDoc(newVideoRef, newVideoData)
        .then(() => {
          toast({ title: 'Success', description: 'Video created successfully.' });
          reset();
        })
        .catch(() => {
          const permissionError = new FirestorePermissionError({
            path: newVideoRef.path,
            operation: 'create',
            requestResourceData: newVideoData,
          });
          errorEmitter.emit('permission-error', permissionError);
        });
    }
  };

  const handleEdit = (video: Video) => {
    setSelectedVideo(video);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  
  const handleCancelEdit = () => {
    setSelectedVideo(null);
  }

  const handleDelete = (video: Video) => {
    setVideoToDelete(video);
    setIsDeleteDialogOpen(true);
  };
  
  const confirmDelete = async () => {
    if (!firestore || !videoToDelete) return;
    const videoDocRef = doc(firestore, 'videos', videoToDelete.id);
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
        setVideoToDelete(null);
      });
  };

  return (
    <>
      <DeleteDialog 
        isOpen={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={confirmDelete}
        title="Delete Video"
        description="Are you sure you want to delete this video? This action cannot be undone."
      />
      <PageHeader
        title="Manage Videos"
        description="Add, edit, and organize all video lectures."
      />
      <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8 space-y-8">
        <Card>
          <form onSubmit={handleSubmit(onSubmit)}>
            <CardHeader>
              <CardTitle>{isEditMode ? 'Edit Video' : 'Add New Video'}</CardTitle>
              <CardDescription>
                  {isEditMode ? 'Modify the details of the existing video below.' : 'Fill out the form to add a new video to the platform.'}
              </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="title">Video Title</Label>
                            <Input id="title" placeholder="e.g., Introduction to Data Structures" {...register('title')} />
                            {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
                        </div>

                         <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="semesterId">Semester</Label>
                                <Controller
                                control={control}
                                name="semesterId"
                                render={({ field }) => (
                                    <Select onValueChange={field.onChange} value={field.value}>
                                    <SelectTrigger><SelectValue placeholder="Select a semester" /></SelectTrigger>
                                    <SelectContent>
                                        {semesters?.map(semester => (
                                        <SelectItem key={semester.id} value={semester.id}>{semester.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                    </Select>
                                )}
                                />
                                {errors.semesterId && <p className="text-sm text-destructive">{errors.semesterId.message}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="subjectId">Subject</Label>
                                <Controller
                                control={control}
                                name="subjectId"
                                render={({ field }) => (
                                    <Select onValueChange={field.onChange} value={field.value} disabled={!selectedSemesterId}>
                                    <SelectTrigger><SelectValue placeholder="Select a subject" /></SelectTrigger>
                                    <SelectContent>
                                        {filteredSubjects.map(subject => (
                                        <SelectItem key={subject.id} value={subject.id}>{subject.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                    </Select>
                                )}
                                />
                                {errors.subjectId && <p className="text-sm text-destructive">{errors.subjectId.message}</p>}
                            </div>
                        </div>
                        
                        <div className="space-y-2">
                            <Label htmlFor="youtubeUrl">YouTube URL</Label>
                            <div className="relative">
                                <Youtube className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input id="youtubeUrl" placeholder="https://www.youtube.com/embed/..." {...register('youtubeUrl')} className="pl-10" />
                            </div>
                            {errors.youtubeUrl && <p className="text-sm text-destructive">{errors.youtubeUrl.message}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="duration">Duration (Optional)</Label>
                            <Input id="duration" placeholder="e.g., 45:30" {...register('duration')} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="description">Description (Optional)</Label>
                            <Textarea id="description" placeholder="A brief summary..." {...register('description')} />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label>Preview</Label>
                        <div className="aspect-video border bg-muted rounded-lg flex items-center justify-center overflow-hidden">
                        {thumbnailUrl ? (
                            <Image src={thumbnailUrl} alt="YouTube Thumbnail Preview" width={480} height={270} className="w-full h-full object-cover"/>
                        ) : (
                            <p className="text-muted-foreground text-sm text-center px-4">Paste a valid YouTube URL to see a preview</p>
                        )}
                        </div>
                        {youtubeId && <p className="text-xs text-muted-foreground pt-2">Video ID: {youtubeId}</p>}
                    </div>
                </div>
            </CardContent>
            <CardFooter className="justify-end gap-2">
              {isEditMode && <Button type="button" variant="outline" onClick={handleCancelEdit}>Cancel</Button>}
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isEditMode ? 'Save Changes' : 'Create Video'}
              </Button>
            </CardFooter>
          </form>
        </Card>
        
        <div className="space-y-4">
          <h2 className="text-2xl font-bold font-headline">Existing Videos</h2>
           {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => ( <Skeleton key={i} className="h-56 w-full" /> ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {videos?.map((video) => (
                  <Card key={video.id}>
                    <CardHeader className="relative p-0">
                      <div className="aspect-video overflow-hidden rounded-t-lg">
                        <Image src={video.thumbnailUrl} alt={video.title} width={480} height={270} className="object-cover w-full h-full" />
                      </div>
                       <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent flex items-center justify-center">
                          <div className="bg-white/90 rounded-full h-12 w-12 flex items-center justify-center shadow-lg backdrop-blur-sm">
                              <Play className="h-6 w-6 text-primary fill-primary ml-1" />
                          </div>
                      </div>
                    </CardHeader>
                    <CardContent className="p-4">
                      <p className="text-sm text-muted-foreground">{subjectMap.get(video.subjectId) ?? 'Unknown Subject'}</p>
                      <CardTitle className="text-base font-semibold leading-tight mt-1">{video.title}</CardTitle>
                      <div className="flex justify-end gap-2 mt-4">
                          <Button variant="ghost" size="icon" onClick={() => handleEdit(video)}>
                              <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDelete(video)}>
                              <Trash2 className="h-4 w-4" />
                          </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
            {!isLoading && videos?.length === 0 && (
                <div className="text-center py-16 border rounded-lg">
                    <h2 className="text-xl font-semibold">No Videos Found</h2>
                    <p className="mt-2 text-muted-foreground">Use the form above to add one.</p>
                </div>
            )}
        </div>
      </div>
    </>
  );
}

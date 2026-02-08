'use client';
import { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import Image from 'next/image';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc, setDoc, serverTimestamp, query } from 'firebase/firestore';
import { Semester, Subject } from '@/lib/types';
import { Loader2, Youtube } from 'lucide-react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { getYouTubeId } from '@/lib/videos-data';

const formSchema = z.object({
  title: z.string().min(5, { message: 'Title must be at least 5 characters.' }),
  semesterId: z.string({ required_error: 'Please select a semester.' }),
  subjectId: z.string({ required_error: 'Please select a subject.' }),
  youtubeUrl: z.string().url({ message: 'Please enter a valid YouTube URL.' }).refine(url => getYouTubeId(url), { message: 'Invalid YouTube URL.' }),
  duration: z.string().optional(),
  description: z.string().optional(),
});
type FormData = z.infer<typeof formSchema>;

export default function AddVideoPage() {
  const { firestore } = useFirebase();
  const { toast } = useToast();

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

  const semestersQuery = useMemoFirebase(() => (firestore ? query(collection(firestore, 'semesters')) : null), [firestore]);
  const { data: semesters } = useCollection<Semester>(semestersQuery);
  
  const subjectsQuery = useMemoFirebase(() => (firestore ? collection(firestore, 'subjects') : null), [firestore]);
  const { data: subjects } = useCollection<Subject>(subjectsQuery);
  
  const selectedSemesterId = watch('semesterId');
  const [filteredSubjects, setFilteredSubjects] = useState<Subject[]>([]);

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
  };

  return (
    <>
      <PageHeader
        title="Manage Videos"
      />
      <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
        <Card className="max-w-4xl mx-auto">
          <form onSubmit={handleSubmit(onSubmit)}>
            <CardContent className="pt-6">
                <div className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                        <h2 className="text-2xl font-bold font-headline tracking-tight">Add New Video</h2>
                        <div className="space-y-2">
                            <Label htmlFor="title">Video Title</Label>
                            <Input id="title" placeholder="e.g., Introduction to Data Structures" {...register('title')} />
                            {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
                        </div>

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
                        
                        <div className="space-y-2">
                            <Label htmlFor="youtubeUrl">YouTube URL</Label>
                            <div className="relative">
                                <Youtube className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input id="youtubeUrl" placeholder="https://www.youtube.com/watch?v=..." {...register('youtubeUrl')} className="pl-10" />
                            </div>
                            {errors.youtubeUrl && <p className="text-sm text-destructive">{errors.youtubeUrl.message}</p>}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="duration">Duration (Optional)</Label>
                                <Input id="duration" placeholder="e.g., 45:30" {...register('duration')} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="description">Description (Optional)</Label>
                                <Textarea id="description" placeholder="A brief summary..." {...register('description')} />
                            </div>
                        </div>
                    </div>
                    <div className="space-y-2 mt-12">
                        <Label>Preview</Label>
                        <div className="aspect-video border bg-muted rounded-lg flex items-center justify-center overflow-hidden">
                        {thumbnailUrl ? (
                            <Image src={thumbnailUrl} alt="YouTube Thumbnail Preview" width={480} height={270} className="w-full h-full object-cover"/>
                        ) : (
                            <p className="text-muted-foreground text-sm">Paste a YouTube URL to see a preview</p>
                        )}
                        </div>
                        {youtubeId && <p className="text-xs text-muted-foreground pt-2">Video ID: {youtubeId}</p>}
                    </div>
                </div>
            </CardContent>
            <CardFooter className="justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => reset()}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Add Video
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </>
  );
}

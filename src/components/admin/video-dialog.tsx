'use client';
import { useEffect, useState, useMemo } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useFirebase } from '@/firebase';
import { collection, doc, updateDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { Video, Semester, Subject } from '@/lib/types';
import { Loader2, Youtube } from 'lucide-react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { getYouTubeId } from '@/lib/videos-data';

interface VideoFormDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  video?: Video | null;
  semesters: Semester[];
  subjects: Subject[];
}

const formSchema = z.object({
  title: z.string().min(5, { message: 'Title must be at least 5 characters.' }),
  semesterId: z.string({ required_error: 'Please select a semester.' }),
  subjectId: z.string({ required_error: 'Please select a subject.' }),
  youtubeUrl: z.string().refine(url => !!getYouTubeId(url), { message: 'Please enter a valid YouTube URL or embed code.' }),
  duration: z.string().optional(),
  description: z.string().optional(),
});
type FormData = z.infer<typeof formSchema>;

export function VideoFormDialog({
  isOpen,
  onOpenChange,
  video,
  semesters,
  subjects,
}: VideoFormDialogProps) {
  const { firestore } = useFirebase();
  const { toast } = useToast();
  const isEditMode = !!video;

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
  
  const selectedSemesterId = watch('semesterId');
  const youtubeUrl = watch('youtubeUrl');
  const youtubeId = useMemo(() => getYouTubeId(youtubeUrl), [youtubeUrl]);
  const thumbnailUrl = youtubeId ? `https://img.youtube.com/vi/${youtubeId}/mqdefault.jpg` : null;

  const [filteredSubjects, setFilteredSubjects] = useState<Subject[]>([]);

  useEffect(() => {
    if (isOpen) {
      if (video) {
        reset(video);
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
    }
  }, [video, isOpen, reset]);

  useEffect(() => {
    if (selectedSemesterId) {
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
    
    const extractedYoutubeId = getYouTubeId(data.youtubeUrl);
    if (!extractedYoutubeId) {
        toast({ title: "Error", description: "Invalid YouTube URL or embed code provided.", variant: "destructive" });
        return;
    }
    
    const videoDataPayload: Omit<Video, 'id' | 'createdAt'> & {createdAt?: any} = {
      title: data.title,
      semesterId: data.semesterId,
      subjectId: data.subjectId,
      youtubeUrl: data.youtubeUrl,
      youtubeId: extractedYoutubeId,
      thumbnailUrl: `https://img.youtube.com/vi/${extractedYoutubeId}/maxresdefault.jpg`,
      duration: data.duration ?? '',
      description: data.description ?? '',
    };

    if (isEditMode && video) {
      const videoDocRef = doc(firestore, 'videos', video.id);
      updateDoc(videoDocRef, videoDataPayload)
        .then(() => {
          toast({ title: 'Success', description: 'Video updated successfully.' });
          onOpenChange(false);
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
          onOpenChange(false);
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

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditMode ? 'Edit Video' : 'Add New Video'}</DialogTitle>
          <DialogDescription>Fill in the details below to add a new video to the library.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          
          <div className="space-y-2">
            <Label htmlFor="youtubeUrl">YouTube URL or Embed Code</Label>
            <div className="relative">
                <Youtube className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input id="youtubeUrl" placeholder="Paste your YouTube link or embed code here" {...register('youtubeUrl')} className="pl-10" />
            </div>
            {errors.youtubeUrl && <p className="text-sm text-destructive">{errors.youtubeUrl.message}</p>}
          </div>

          {thumbnailUrl && (
            <div className="rounded-lg overflow-hidden aspect-video border bg-muted">
                <Image src={thumbnailUrl} alt="YouTube Thumbnail" width={480} height={270} className="w-full h-full object-cover"/>
            </div>
          )}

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
                        {semesters.map(semester => (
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
            <Label htmlFor="duration">Duration (Optional)</Label>
            <Input id="duration" placeholder="e.g., 45:30" {...register('duration')} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description (Optional)</Label>
            <Textarea id="description" placeholder="A brief summary of the video content..." {...register('description')} />
          </div>


          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isEditMode ? 'Save Changes' : 'Create Video'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

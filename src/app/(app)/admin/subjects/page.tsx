'use client';
import { useState, useMemo, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, doc, setDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { Subject, Semester } from '@/lib/types';
import { Edit, Trash2, Loader2, BookCopy } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { DeleteDialog } from '@/components/admin/delete-dialog';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { getYouTubeId } from '@/lib/videos-data';

const formSchema = z.object({
  name: z.string().min(3, { message: 'Subject name must be at least 3 characters.' }),
  semesterId: z.string({ required_error: 'Please select a semester.' }),
  notesUrl: z.string().url({ message: 'Please enter a valid URL.' }).optional().or(z.literal('')),
  syllabusUrl: z.string().url({ message: 'Please enter a valid URL.' }).optional().or(z.literal('')),
  youtubeUrl: z.string().optional().or(z.literal('')).refine(
    (url) => !url || !!getYouTubeId(url), {
      message: 'Please enter a valid YouTube URL or embed code.'
    }
  ),
  pyqUrl: z.string().url({ message: 'Please enter a valid URL.' }).optional().or(z.literal('')),
  practicalUrl: z.string().url({ message: 'Please enter a valid URL.' }).optional().or(z.literal('')),
});
type FormData = z.infer<typeof formSchema>;


export default function SubjectsPage() {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [subjectToDelete, setSubjectToDelete] = useState<Subject | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);

  const firestore = useFirestore();
  const { toast } = useToast();
  const isEditMode = !!selectedSubject;
  
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
        name: '',
        semesterId: undefined,
        notesUrl: '',
        syllabusUrl: '',
        youtubeUrl: '',
        pyqUrl: '',
        practicalUrl: '',
    }
  });

  useEffect(() => {
    if (selectedSubject) {
      reset({ 
        name: selectedSubject.name, 
        semesterId: selectedSubject.semesterId,
        notesUrl: selectedSubject.notesUrl || '',
        syllabusUrl: selectedSubject.syllabusUrl || '',
        youtubeUrl: selectedSubject.youtubeUrl || '',
        pyqUrl: selectedSubject.pyqUrl || '',
        practicalUrl: selectedSubject.practicalUrl || '',
       });
    } else {
      reset({ 
        name: '', 
        semesterId: undefined,
        notesUrl: '',
        syllabusUrl: '',
        youtubeUrl: '',
        pyqUrl: '',
        practicalUrl: '',
      });
    }
  }, [selectedSubject, reset]);


  const subjectsQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'subjects'), orderBy('name')) : null),
    [firestore]
  );
  const { data: subjects, isLoading: subjectsLoading } = useCollection<Subject>(subjectsQuery);

  const semestersQuery = useMemoFirebase(
    () => (firestore ? collection(firestore, 'semesters') : null),
    [firestore]
  );
  const { data: semesters, isLoading: semestersLoading } = useCollection<Semester>(semestersQuery);
  
  const isLoading = subjectsLoading || semestersLoading;

  const semesterMap = useMemo(() => {
    if (!semesters) return new Map();
    return new Map(semesters.map(s => [s.id, s.name]));
  }, [semesters]);
  
  const onSubmit = async (data: FormData) => {
    if (!firestore) return;
    const subjectDataPayload = { ...data };

    if (isEditMode && selectedSubject) {
      const subjectDocRef = doc(firestore, 'subjects', selectedSubject.id);
      updateDoc(subjectDocRef, subjectDataPayload)
        .then(() => {
          toast({ title: 'Success', description: 'Subject updated successfully.' });
          setSelectedSubject(null);
        })
        .catch(() => {
          const permissionError = new FirestorePermissionError({
            path: subjectDocRef.path,
            operation: 'update',
            requestResourceData: subjectDataPayload,
          });
          errorEmitter.emit('permission-error', permissionError);
        });
    } else {
      const subjectCollection = collection(firestore, 'subjects');
      const newSubjectRef = doc(subjectCollection);
      const newSubjectData = { ...subjectDataPayload, id: newSubjectRef.id };

      setDoc(newSubjectRef, newSubjectData)
        .then(() => {
          toast({ title: 'Success', description: 'Subject created successfully.' });
          reset();
        })
        .catch(() => {
          const permissionError = new FirestorePermissionError({
            path: newSubjectRef.path,
            operation: 'create',
            requestResourceData: newSubjectData,
          });
          errorEmitter.emit('permission-error', permissionError);
        });
    }
  };

  const handleEdit = (subject: Subject) => {
    setSelectedSubject(subject);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (subject: Subject) => {
    setSubjectToDelete(subject);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!firestore || !subjectToDelete) return;
    const subjectDocRef = doc(firestore, 'subjects', subjectToDelete.id);
    deleteDoc(subjectDocRef)
      .then(() => {
        toast({ title: 'Success', description: 'Subject deleted successfully.' });
      })
      .catch(() => {
        const permissionError = new FirestorePermissionError({
          path: subjectDocRef.path,
          operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
      })
      .finally(() => {
        setIsDeleteDialogOpen(false);
        setSubjectToDelete(null);
      });
  };

  const handleCancelEdit = () => {
    setSelectedSubject(null);
  }

  return (
    <>
      <DeleteDialog 
        isOpen={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={confirmDelete}
        title="Delete Subject"
        description="Are you sure you want to delete this subject? This action cannot be undone."
      />
      <PageHeader
        title="Manage Subjects"
        description="Add, edit, and organize course subjects and their resource links."
      />
      <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8 space-y-8">
        <Card>
            <form onSubmit={handleSubmit(onSubmit)}>
                <CardHeader>
                    <CardTitle>{isEditMode ? 'Edit Subject' : 'Add New Subject'}</CardTitle>
                    <CardDescription>
                        {isEditMode ? 'Modify the details of the existing subject below.' : 'Fill out the form to add a new subject to the platform.'}
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <Label htmlFor="name">Subject Name</Label>
                            <Input id="name" placeholder="e.g., Data Structures" {...register('name')} />
                            {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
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
                    </div>
                     <div className="space-y-2">
                        <Label>Resource Links (Optional)</Label>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                             <div className="space-y-2">
                                <Label htmlFor="notesUrl" className="text-sm font-normal text-muted-foreground">Notes URL</Label>
                                <Input id="notesUrl" placeholder="https://..." {...register('notesUrl')} />
                                {errors.notesUrl && <p className="text-sm text-destructive">{errors.notesUrl.message}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="syllabusUrl" className="text-sm font-normal text-muted-foreground">Syllabus URL</Label>
                                <Input id="syllabusUrl" placeholder="https://..." {...register('syllabusUrl')} />
                                {errors.syllabusUrl && <p className="text-sm text-destructive">{errors.syllabusUrl.message}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="youtubeUrl" className="text-sm font-normal text-muted-foreground">YouTube URL</Label>
                                <Input id="youtubeUrl" placeholder="YouTube URL or embed code" {...register('youtubeUrl')} />
                                {errors.youtubeUrl && <p className="text-sm text-destructive">{errors.youtubeUrl.message}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="pyqUrl" className="text-sm font-normal text-muted-foreground">PYQs URL</Label>
                                <Input id="pyqUrl" placeholder="https://..." {...register('pyqUrl')} />
                                {errors.pyqUrl && <p className="text-sm text-destructive">{errors.pyqUrl.message}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="practicalUrl" className="text-sm font-normal text-muted-foreground">Practicals URL</Label>
                                <Input id="practicalUrl" placeholder="https://..." {...register('practicalUrl')} />
                                {errors.practicalUrl && <p className="text-sm text-destructive">{errors.practicalUrl.message}</p>}
                            </div>
                        </div>
                     </div>
                </CardContent>
                <CardFooter className="justify-end gap-2">
                    {isEditMode && <Button type="button" variant="outline" onClick={handleCancelEdit}>Cancel</Button>}
                    <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {isEditMode ? 'Save Changes' : 'Add Subject'}
                    </Button>
                </CardFooter>
            </form>
        </Card>

        <div className="space-y-4">
            <h2 className="text-2xl font-bold font-headline">Existing Subjects</h2>
            {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                <Skeleton key={i} className="h-48 w-full" />
                ))}
            </div>
            ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {subjects?.map((subject) => (
                <Card key={subject.id}>
                    <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2"><BookCopy className="h-5 w-5 text-primary" /> {subject.name}</CardTitle>
                    <CardDescription>{semesterMap.get(subject.semesterId) ?? 'Unknown Semester'}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ul className="text-sm text-muted-foreground list-disc pl-5 mt-2 space-y-1">
                            {subject.notesUrl && <li><a href={subject.notesUrl} target="_blank"  rel="noopener noreferrer" className="hover:underline text-primary">Notes</a></li>}
                            {subject.syllabusUrl && <li><a href={subject.syllabusUrl} target="_blank"  rel="noopener noreferrer" className="hover:underline text-primary">Syllabus</a></li>}
                            {subject.youtubeUrl && <li><a href={subject.youtubeUrl} target="_blank" rel="noopener noreferrer" className="hover:underline text-primary">YouTube Video</a></li>}
                            {subject.pyqUrl && <li><a href={subject.pyqUrl} target="_blank" rel="noopener noreferrer" className="hover:underline text-primary">PYQs</a></li>}
                            {subject.practicalUrl && <li><a href={subject.practicalUrl} target="_blank" rel="noopener noreferrer" className="hover:underline text-primary">Practicals</a></li>}
                        </ul>
                        {!(subject.notesUrl || subject.youtubeUrl || subject.syllabusUrl || subject.pyqUrl || subject.practicalUrl) && (
                            <p className="text-sm text-muted-foreground mt-2">No links attached.</p>
                        )}
                    <div className="flex justify-end gap-2 pt-2">
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(subject)}>
                            <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDelete(subject)}>
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </div>
                    </CardContent>
                </Card>
                ))}
            </div>
            )}
            {!isLoading && subjects?.length === 0 && (
                <div className="text-center py-16 border rounded-lg">
                    <h2 className="text-xl font-semibold">No Subjects Found</h2>
                    <p className="mt-2 text-muted-foreground">Use the form above to add one.</p>
                </div>
            )}
        </div>
      </div>
    </>
  );
}

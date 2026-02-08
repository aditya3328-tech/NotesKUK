'use client';
import { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useFirebase } from '@/firebase';
import { collection, doc, updateDoc, setDoc } from 'firebase/firestore';
import { Note, Semester, Subject } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface NoteFormDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  note?: Note | null;
  semesters: Semester[];
  subjects: Subject[];
}

const formSchema = z.object({
  semesterId: z.string({ required_error: 'Please select a semester.' }),
  subjectId: z.string({ required_error: 'Please select a subject.' }),
  notesUrl: z.string().url({ message: 'Please enter a valid URL.' }).optional().or(z.literal('')),
  pyqUrl: z.string().url({ message: 'Please enter a valid URL.' }).optional().or(z.literal('')),
  syllabusUrl: z.string().url({ message: 'Please enter a valid URL.' }).optional().or(z.literal('')),
  practicalUrl: z.string().url({ message: 'Please enter a valid URL.' }).optional().or(z.literal('')),
});
type FormData = z.infer<typeof formSchema>;

export function NoteFormDialog({
  isOpen,
  onOpenChange,
  note,
  semesters,
  subjects,
}: NoteFormDialogProps) {
  const { firestore } = useFirebase();
  const { toast } = useToast();
  const isEditMode = !!note;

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
        notesUrl: '',
        pyqUrl: '',
        syllabusUrl: '',
        practicalUrl: '',
    }
  });
  
  const selectedSemester = watch('semesterId');
  const [filteredSubjects, setFilteredSubjects] = useState<Subject[]>([]);

  useEffect(() => {
    if (note) {
      reset(note);
    } else {
      reset({
        semesterId: undefined,
        subjectId: undefined,
        notesUrl: '',
        pyqUrl: '',
        syllabusUrl: '',
        practicalUrl: '',
      });
    }
  }, [note, reset]);

  useEffect(() => {
    if (selectedSemester) {
      setFilteredSubjects(subjects.filter(s => s.semesterId === selectedSemester));
      // Reset subject if it's not in the new list of filtered subjects
      const currentSubjectId = watch('subjectId');
      if (currentSubjectId && !subjects.some(s => s.id === currentSubjectId && s.semesterId === selectedSemester)) {
        setValue('subjectId', '');
      }
    } else {
      setFilteredSubjects([]);
    }
  }, [selectedSemester, subjects, watch, setValue]);

  const onSubmit = async (data: FormData) => {
    if (!firestore) return;
    
    // Ensure at least one URL is provided
    if (!data.notesUrl && !data.pyqUrl && !data.syllabusUrl && !data.practicalUrl) {
      toast({
        title: 'Validation Error',
        description: 'Please provide at least one URL.',
        variant: 'destructive',
      });
      return;
    }

    // Sanitize optional empty strings to be empty in firestore
    const noteDataPayload = {
      ...data,
      notesUrl: data.notesUrl || '',
      pyqUrl: data.pyqUrl || '',
      syllabusUrl: data.syllabusUrl || '',
      practicalUrl: data.practicalUrl || '',
    }

    if (isEditMode && note) {
      const noteDocRef = doc(firestore, 'notes', note.id);
      updateDoc(noteDocRef, noteDataPayload)
        .then(() => {
          toast({
            title: 'Success',
            description: 'Note bundle updated successfully.',
          });
          onOpenChange(false);
        })
        .catch(() => {
          const permissionError = new FirestorePermissionError({
            path: noteDocRef.path,
            operation: 'update',
            requestResourceData: noteDataPayload,
          });
          errorEmitter.emit('permission-error', permissionError);
        });
    } else {
      const noteCollection = collection(firestore, 'notes');
      const newNoteRef = doc(noteCollection);
      const newNoteData = { ...noteDataPayload, id: newNoteRef.id };

      setDoc(newNoteRef, newNoteData)
        .then(() => {
          toast({
            title: 'Success',
            description: 'Note bundle created successfully.',
          });
          onOpenChange(false);
        })
        .catch(() => {
          const permissionError = new FirestorePermissionError({
            path: newNoteRef.path,
            operation: 'create',
            requestResourceData: newNoteData,
          });
          errorEmitter.emit('permission-error', permissionError);
        });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditMode ? 'Edit Note Bundle' : 'Add New Note Bundle'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="semesterId">Semester</Label>
            <Controller
              control={control}
              name="semesterId"
              render={({ field }) => (
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a semester" />
                  </SelectTrigger>
                  <SelectContent>
                    {semesters.map(semester => (
                      <SelectItem key={semester.id} value={semester.id}>
                        {semester.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.semesterId && (
              <p className="text-sm text-destructive">{errors.semesterId.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="subjectId">Subject</Label>
            <Controller
              control={control}
              name="subjectId"
              render={({ field }) => (
                <Select onValueChange={field.onChange} value={field.value} disabled={!selectedSemester}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a subject" />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredSubjects.map(subject => (
                      <SelectItem key={subject.id} value={subject.id}>
                        {subject.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.subjectId && (
              <p className="text-sm text-destructive">{errors.subjectId.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="notesUrl">Notes URL</Label>
            <Input id="notesUrl" placeholder="https://..." {...register('notesUrl')} />
             {errors.notesUrl && <p className="text-sm text-destructive">{errors.notesUrl.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="pyqUrl">PYQs URL</Label>
            <Input id="pyqUrl" placeholder="https://..." {...register('pyqUrl')} />
            {errors.pyqUrl && <p className="text-sm text-destructive">{errors.pyqUrl.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="syllabusUrl">Syllabus URL</Label>
            <Input id="syllabusUrl" placeholder="https://..." {...register('syllabusUrl')} />
            {errors.syllabusUrl && <p className="text-sm text-destructive">{errors.syllabusUrl.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="practicalUrl">Practicals URL</Label>
            <Input id="practicalUrl" placeholder="https://..." {...register('practicalUrl')} />
            {errors.practicalUrl && <p className="text-sm text-destructive">{errors.practicalUrl.message}</p>}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isEditMode ? 'Save Changes' : 'Create'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

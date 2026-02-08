'use client';
import { useEffect } from 'react';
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
import { Subject, Semester } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface SubjectFormDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  subject?: Subject | null;
  semesters: Semester[];
}

const formSchema = z.object({
  name: z.string().min(3, { message: 'Subject name must be at least 3 characters.' }),
  semesterId: z.string({ required_error: 'Please select a semester.' }),
  notesUrl: z.string().url({ message: 'Please enter a valid URL.' }).optional().or(z.literal('')),
  pyqUrl: z.string().url({ message: 'Please enter a valid URL.' }).optional().or(z.literal('')),
  syllabusUrl: z.string().url({ message: 'Please enter a valid URL.' }).optional().or(z.literal('')),
  practicalUrl: z.string().url({ message: 'Please enter a valid URL.' }).optional().or(z.literal('')),
});
type FormData = z.infer<typeof formSchema>;

export function SubjectFormDialog({
  isOpen,
  onOpenChange,
  subject,
  semesters,
}: SubjectFormDialogProps) {
  const { firestore } = useFirebase();
  const { toast } = useToast();
  const isEditMode = !!subject;

  const {
    register,
    handleSubmit,
    reset,
    control,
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

  useEffect(() => {
    if (subject) {
      reset({ 
        name: subject.name, 
        semesterId: subject.semesterId,
        notesUrl: subject.notesUrl || '',
        pyqUrl: subject.pyqUrl || '',
        syllabusUrl: subject.syllabusUrl || '',
        practicalUrl: subject.practicalUrl || '',
       });
    } else {
      reset({ 
        name: '', 
        semesterId: undefined,
        notesUrl: '',
        pyqUrl: '',
        syllabusUrl: '',
        practicalUrl: '',
      });
    }
  }, [subject, reset]);

  const onSubmit = async (data: FormData) => {
    if (!firestore) return;
    const subjectDataPayload = { ...data };

    if (isEditMode && subject) {
      const subjectDocRef = doc(firestore, 'subjects', subject.id);
      updateDoc(subjectDocRef, subjectDataPayload)
        .then(() => {
          toast({
            title: 'Success',
            description: 'Subject updated successfully.',
          });
          onOpenChange(false);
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
          toast({
            title: 'Success',
            description: 'Subject created successfully.',
          });
          onOpenChange(false);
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

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditMode ? 'Edit Subject' : 'Add New Subject'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Subject Name</Label>
            <Input
              id="name"
              placeholder="e.g., Data Structures"
              {...register('name')}
            />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
          </div>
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

    
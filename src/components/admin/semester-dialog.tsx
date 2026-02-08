'use client';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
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
import { Semester } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

interface SemesterFormDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  semester?: Semester | null;
}

const formSchema = z.object({
  name: z.string().min(3, { message: 'Semester name must be at least 3 characters.' }),
});
type FormData = z.infer<typeof formSchema>;

export function SemesterFormDialog({
  isOpen,
  onOpenChange,
  semester,
}: SemesterFormDialogProps) {
  const { firestore } = useFirebase();
  const { toast } = useToast();
  const isEditMode = !!semester;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  useEffect(() => {
    if (semester) {
      reset({ name: semester.name });
    } else {
      reset({ name: '' });
    }
  }, [semester, reset]);

  const onSubmit = async (data: FormData) => {
    if (!firestore) return;

    if (isEditMode && semester) {
      const semesterDocRef = doc(firestore, 'semesters', semester.id);
      const updateData = { name: data.name };
      updateDoc(semesterDocRef, updateData)
        .then(() => {
          toast({
            title: 'Success',
            description: 'Semester updated successfully.',
          });
          onOpenChange(false);
        })
        .catch(() => {
          const permissionError = new FirestorePermissionError({
            path: semesterDocRef.path,
            operation: 'update',
            requestResourceData: updateData,
          });
          errorEmitter.emit('permission-error', permissionError);
        });
    } else {
      const semesterCollection = collection(firestore, 'semesters');
      const newSemesterRef = doc(semesterCollection);
      const semesterData = { name: data.name, id: newSemesterRef.id };

      setDoc(newSemesterRef, semesterData)
        .then(() => {
          toast({
            title: 'Success',
            description: 'Semester created successfully.',
          });
          onOpenChange(false);
        })
        .catch(() => {
          const permissionError = new FirestorePermissionError({
            path: newSemesterRef.path,
            operation: 'create',
            requestResourceData: semesterData,
          });
          errorEmitter.emit('permission-error', permissionError);
        });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEditMode ? 'Edit Semester' : 'Add New Semester'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Semester Name</Label>
            <Input
              id="name"
              placeholder="e.g., Semester 1"
              {...register('name')}
            />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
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

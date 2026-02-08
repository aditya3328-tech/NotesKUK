'use client';
import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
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
import { Test, Subject } from '@/lib/types';
import { Edit, Trash2, Loader2, ClipboardCheck, Plus, ListChecks } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { DeleteDialog } from '@/components/admin/delete-dialog';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

const formSchema = z.object({
  subjectId: z.string({ required_error: 'Please select a subject.' }),
  difficulty: z.enum(['Easy', 'Medium', 'Hard'], { required_error: 'Please select a difficulty.' }),
  duration: z.coerce.number().min(1, { message: 'Duration must be at least 1 minute.' }),
  passPercentage: z.coerce.number().min(0).max(100, { message: 'Pass percentage must be between 0 and 100.' }),
});
type FormData = z.infer<typeof formSchema>;

export default function TestsPage() {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [testToDelete, setTestToDelete] = useState<Test | null>(null);
  const [selectedTest, setSelectedTest] = useState<Test | null>(null);

  const firestore = useFirestore();
  const { toast } = useToast();
  const isEditMode = !!selectedTest;

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  useEffect(() => {
    if (selectedTest) {
      reset({
        subjectId: selectedTest.subjectId,
        difficulty: selectedTest.difficulty,
        duration: selectedTest.duration,
        passPercentage: selectedTest.passPercentage,
      });
    } else {
      reset({
        subjectId: undefined,
        difficulty: undefined,
        duration: 30,
        passPercentage: 40,
      });
    }
  }, [selectedTest, reset]);

  const testsQuery = useMemoFirebase(() => (firestore ? query(collection(firestore, 'tests')) : null), [firestore]);
  const { data: tests, isLoading: testsLoading } = useCollection<Test>(testsQuery);

  const subjectsQuery = useMemoFirebase(() => (firestore ? query(collection(firestore, 'subjects')) : null), [firestore]);
  const { data: subjects, isLoading: subjectsLoading } = useCollection<Subject>(subjectsQuery);

  const isLoading = testsLoading || subjectsLoading;

  const subjectMap = useMemo(() => {
    if (!subjects) return new Map();
    return new Map(subjects.map(s => [s.id, s.name]));
  }, [subjects]);

  const onSubmit = async (data: FormData) => {
    if (!firestore) return;

    if (isEditMode && selectedTest) {
      const testDocRef = doc(firestore, 'tests', selectedTest.id);
      updateDoc(testDocRef, data)
        .then(() => {
          toast({ title: 'Success', description: 'Test updated successfully.' });
          setSelectedTest(null);
        })
        .catch(() => {
          const permissionError = new FirestorePermissionError({
            path: testDocRef.path,
            operation: 'update',
            requestResourceData: data,
          });
          errorEmitter.emit('permission-error', permissionError);
        });
    } else {
      const testCollection = collection(firestore, 'tests');
      const newTestRef = doc(testCollection);
      const newTestData = { ...data, id: newTestRef.id };

      setDoc(newTestRef, newTestData)
        .then(() => {
          toast({ title: 'Success', description: 'Test created successfully.' });
          reset({ subjectId: undefined, difficulty: undefined, duration: 30, passPercentage: 40 });
        })
        .catch(() => {
          const permissionError = new FirestorePermissionError({
            path: newTestRef.path,
            operation: 'create',
            requestResourceData: newTestData,
          });
          errorEmitter.emit('permission-error', permissionError);
        });
    }
  };

  const handleEdit = (test: Test) => {
    setSelectedTest(test);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  
  const handleCancelEdit = () => {
    setSelectedTest(null);
  };

  const handleDelete = (test: Test) => {
    setTestToDelete(test);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!firestore || !testToDelete) return;
    const testDocRef = doc(firestore, 'tests', testToDelete.id);
    // Note: This doesn't delete the questions subcollection.
    // A cloud function would be needed for that in production.
    deleteDoc(testDocRef)
      .then(() => {
        toast({ title: 'Success', description: 'Test deleted successfully.' });
      })
      .catch(() => {
        const permissionError = new FirestorePermissionError({
          path: testDocRef.path,
          operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
      })
      .finally(() => {
        setIsDeleteDialogOpen(false);
        setTestToDelete(null);
      });
  };

  return (
    <>
      <DeleteDialog
        isOpen={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={confirmDelete}
        title="Delete Test"
        description="Are you sure you want to delete this test and all its questions? This action cannot be undone."
      />
      <PageHeader
        title="Manage Tests"
        description="Create, edit, and organize tests and quizzes."
      />
      <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8 space-y-8">
        <Card>
          <form onSubmit={handleSubmit(onSubmit)}>
            <CardHeader>
              <CardTitle>{isEditMode ? 'Edit Test' : 'Add New Test'}</CardTitle>
              <CardDescription>{isEditMode ? 'Modify the test details below.' : 'Fill out the form to create a new test.'}</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="space-y-2">
                <Label htmlFor="subjectId">Subject</Label>
                <Controller
                  control={control}
                  name="subjectId"
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger><SelectValue placeholder="Select a subject" /></SelectTrigger>
                      <SelectContent>
                        {subjects?.map(subject => (
                          <SelectItem key={subject.id} value={subject.id}>{subject.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.subjectId && <p className="text-sm text-destructive">{errors.subjectId.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="difficulty">Difficulty</Label>
                <Controller
                  control={control}
                  name="difficulty"
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger><SelectValue placeholder="Select difficulty" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Easy">Easy</SelectItem>
                        <SelectItem value="Medium">Medium</SelectItem>
                        <SelectItem value="Hard">Hard</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.difficulty && <p className="text-sm text-destructive">{errors.difficulty.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="duration">Duration (minutes)</Label>
                <Input id="duration" type="number" placeholder="e.g., 30" {...register('duration')} />
                {errors.duration && <p className="text-sm text-destructive">{errors.duration.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="passPercentage">Pass Percentage (%)</Label>
                <Input id="passPercentage" type="number" placeholder="e.g., 40" {...register('passPercentage')} />
                {errors.passPercentage && <p className="text-sm text-destructive">{errors.passPercentage.message}</p>}
              </div>
            </CardContent>
            <CardFooter className="justify-end gap-2">
                {isEditMode && <Button type="button" variant="outline" onClick={handleCancelEdit}>Cancel</Button>}
                <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {isEditMode ? 'Save Changes' : 'Add Test'}
                </Button>
            </CardFooter>
          </form>
        </Card>

        <div className="space-y-4">
          <h2 className="text-2xl font-bold font-headline">Existing Tests</h2>
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-52 w-full" />)}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {tests?.map((test) => (
                <Card key={test.id} className="flex flex-col">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <ListChecks className="h-5 w-5 text-primary" /> 
                      {subjectMap.get(test.subjectId) ?? 'Test'}
                    </CardTitle>
                    <CardDescription>Difficulty: {test.difficulty}</CardDescription>
                  </CardHeader>
                  <CardContent className="flex-grow space-y-2 text-sm text-muted-foreground">
                      <p>Duration: {test.duration} minutes</p>
                      <p>Passing Score: {test.passPercentage}%</p>
                  </CardContent>
                  <CardFooter className="flex-col items-stretch gap-2">
                     <Button asChild variant="secondary">
                        <Link href={`/admin/tests/${test.id}`}>
                            <Plus className="mr-2 h-4 w-4" /> Manage Questions
                        </Link>
                     </Button>
                     <div className="flex justify-end">
                        <Button variant="ghost" size="sm" onClick={() => handleEdit(test)}>
                            <Edit className="mr-2 h-4 w-4" /> Edit
                        </Button>
                        <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => handleDelete(test)}>
                            <Trash2 className="mr-2 h-4 w-4" /> Delete
                        </Button>
                     </div>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
          {!isLoading && tests?.length === 0 && (
              <div className="text-center py-16 border rounded-lg">
                  <h2 className="text-xl font-semibold">No Tests Found</h2>
                  <p className="mt-2 text-muted-foreground">Use the form above to add one.</p>
              </div>
          )}
        </div>
      </div>
    </>
  );
}

'use client';
import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { useDoc, useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, doc, setDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { Test, Question, Subject } from '@/lib/types';
import { Edit, Trash2, Loader2, HelpCircle, ArrowLeft, CheckCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { DeleteDialog } from '@/components/admin/delete-dialog';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

const formSchema = z.object({
  questionText: z.string().min(10, { message: 'Question text must be at least 10 characters.' }),
  option1: z.string().min(1, { message: 'Option 1 is required.' }),
  option2: z.string().min(1, { message: 'Option 2 is required.' }),
  option3: z.string().min(1, { message: 'Option 3 is required.' }),
  option4: z.string().min(1, { message: 'Option 4 is required.' }),
  correctAnswer: z.enum(['option1', 'option2', 'option3', 'option4'], { required_error: 'Please select the correct answer.' }),
});
type FormData = z.infer<typeof formSchema>;

export default function ManageQuestionsPage() {
  const params = useParams();
  const testId = params.testId as string;
  const { toast } = useToast();
  const firestore = useFirestore();

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [questionToDelete, setQuestionToDelete] = useState<Question | null>(null);
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null);
  const isEditMode = !!selectedQuestion;

  const testDocRef = useMemoFirebase(() => (firestore && testId ? doc(firestore, 'tests', testId) : null), [firestore, testId]);
  const { data: test, isLoading: testLoading } = useDoc<Test>(testDocRef);

  const subjectDocRef = useMemoFirebase(() => (firestore && test?.subjectId ? doc(firestore, 'subjects', test.subjectId) : null), [firestore, test]);
  const { data: subject, isLoading: subjectLoading } = useDoc<Subject>(subjectDocRef);

  const questionsQuery = useMemoFirebase(() => (firestore && testId ? query(collection(firestore, `tests/${testId}/questions`)) : null), [firestore, testId]);
  const { data: questions, isLoading: questionsLoading } = useCollection<Question>(questionsQuery);
  
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(formSchema) });

  useEffect(() => {
    if (selectedQuestion) {
      reset(selectedQuestion);
    } else {
      reset({ questionText: '', option1: '', option2: '', option3: '', option4: '', correctAnswer: undefined });
    }
  }, [selectedQuestion, reset]);

  const onSubmit = async (data: FormData) => {
    if (!firestore || !testId) return;

    if (isEditMode && selectedQuestion) {
      const questionDocRef = doc(firestore, `tests/${testId}/questions`, selectedQuestion.id);
      updateDoc(questionDocRef, data)
        .then(() => {
          toast({ title: 'Success', description: 'Question updated successfully.' });
          setSelectedQuestion(null);
        })
        .catch(() => {
            const permissionError = new FirestorePermissionError({
                path: questionDocRef.path,
                operation: 'update',
                requestResourceData: data,
            });
            errorEmitter.emit('permission-error', permissionError);
        });
    } else {
      const questionsCollection = collection(firestore, `tests/${testId}/questions`);
      const newQuestionRef = doc(questionsCollection);
      const newQuestionData = { ...data, id: newQuestionRef.id, testId };

      setDoc(newQuestionRef, newQuestionData)
        .then(() => {
          toast({ title: 'Success', description: 'Question added successfully.' });
          reset({ questionText: '', option1: '', option2: '', option3: '', option4: '', correctAnswer: undefined });
        })
        .catch(() => {
            const permissionError = new FirestorePermissionError({
                path: newQuestionRef.path,
                operation: 'create',
                requestResourceData: newQuestionData,
            });
            errorEmitter.emit('permission-error', permissionError);
        });
    }
  };

  const handleEdit = (question: Question) => {
    setSelectedQuestion(question);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  
  const handleCancelEdit = () => {
    setSelectedQuestion(null);
  };
  
  const handleDelete = (question: Question) => {
    setQuestionToDelete(question);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!firestore || !testId || !questionToDelete) return;
    const questionDocRef = doc(firestore, `tests/${testId}/questions`, questionToDelete.id);
    deleteDoc(questionDocRef)
      .then(() => {
        toast({ title: 'Success', description: 'Question deleted successfully.' });
      })
      .catch(() => {
        const permissionError = new FirestorePermissionError({ path: questionDocRef.path, operation: 'delete' });
        errorEmitter.emit('permission-error', permissionError);
      })
      .finally(() => {
        setIsDeleteDialogOpen(false);
        setQuestionToDelete(null);
      });
  };

  const isLoading = testLoading || subjectLoading || questionsLoading;

  return (
    <>
      <DeleteDialog
        isOpen={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={confirmDelete}
        title="Delete Question"
        description="Are you sure you want to delete this question? This action cannot be undone."
      />
      <PageHeader
        title={isLoading ? 'Loading...' : `Manage Questions for ${subject?.name || 'Test'}`}
        description={isLoading ? '' : `Difficulty: ${test?.difficulty} | Duration: ${test?.duration} mins | Passing: ${test?.passPercentage}%`}
      >
        <Button asChild variant="outline">
          <Link href="/admin/tests"><ArrowLeft className="mr-2 h-4 w-4" /> Back to Tests</Link>
        </Button>
      </PageHeader>
      <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8 space-y-8">
        <Card>
          <form onSubmit={handleSubmit(onSubmit)}>
            <CardHeader>
              <CardTitle>{isEditMode ? 'Edit Question' : 'Add New Question'}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="questionText">Question Text</Label>
                <Textarea id="questionText" placeholder="What is the capital of..." {...register('questionText')} />
                {errors.questionText && <p className="text-sm text-destructive">{errors.questionText.message}</p>}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="option1">Option 1</Label>
                  <Input id="option1" {...register('option1')} />
                  {errors.option1 && <p className="text-sm text-destructive">{errors.option1.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="option2">Option 2</Label>
                  <Input id="option2" {...register('option2')} />
                  {errors.option2 && <p className="text-sm text-destructive">{errors.option2.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="option3">Option 3</Label>
                  <Input id="option3" {...register('option3')} />
                  {errors.option3 && <p className="text-sm text-destructive">{errors.option3.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="option4">Option 4</Label>
                  <Input id="option4" {...register('option4')} />
                  {errors.option4 && <p className="text-sm text-destructive">{errors.option4.message}</p>}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Correct Answer</Label>
                <Controller
                    control={control}
                    name="correctAnswer"
                    render={({ field }) => (
                        <RadioGroup onValueChange={field.onChange} value={field.value} className="flex gap-4 md:gap-8">
                            {[1, 2, 3, 4].map(i => (
                                <div key={i} className="flex items-center space-x-2">
                                <RadioGroupItem value={`option${i}`} id={`option${i}`} />
                                <Label htmlFor={`option${i}`}>Option {i}</Label>
                                </div>
                            ))}
                        </RadioGroup>
                    )}
                />
                {errors.correctAnswer && <p className="text-sm text-destructive">{errors.correctAnswer.message}</p>}
              </div>
            </CardContent>
            <CardFooter className="justify-end gap-2">
              {isEditMode && <Button type="button" variant="outline" onClick={handleCancelEdit}>Cancel</Button>}
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isEditMode ? 'Save Changes' : 'Add Question'}
              </Button>
            </CardFooter>
          </form>
        </Card>

        <div className="space-y-4">
          <h2 className="text-2xl font-bold font-headline">Existing Questions ({questions?.length ?? 0})</h2>
          {isLoading ? (
            <Skeleton className="h-64 w-full" />
          ) : (
            <div className="space-y-4">
              {questions?.map((q) => (
                <Card key={q.id}>
                    <CardHeader className="flex flex-row justify-between items-start">
                        <div className="space-y-1.5">
                            <CardTitle className="flex items-start gap-2 text-base">
                                <HelpCircle className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" /> 
                                {q.questionText}
                            </CardTitle>
                        </div>
                        <div className="flex gap-2">
                             <Button variant="ghost" size="icon" onClick={() => handleEdit(q)}>
                                <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDelete(q)}>
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 text-sm">
                            {['option1', 'option2', 'option3', 'option4'].map(opt => (
                                <div key={opt} className={`flex items-center gap-2 ${q.correctAnswer === opt ? 'text-green-500 font-semibold' : 'text-muted-foreground'}`}>
                                    {q.correctAnswer === opt && <CheckCircle className="h-4 w-4" />}
                                    <span>{opt}: {(q as any)[opt]}</span>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
              ))}
            </div>
          )}
           {!isLoading && questions?.length === 0 && (
              <div className="text-center py-16 border rounded-lg">
                  <h2 className="text-xl font-semibold">No Questions Found</h2>
                  <p className="mt-2 text-muted-foreground">Use the form above to add one.</p>
              </div>
          )}
        </div>
      </div>
    </>
  );
}

'use client';
import { useState, useMemo } from 'react';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Subject, Semester } from '@/lib/types';
import { PlusCircle, Edit, Trash2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { SubjectFormDialog } from '@/components/admin/subject-dialog';
import { DeleteDialog } from '@/components/admin/delete-dialog';
import { deleteDoc, doc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export default function SubjectsPage() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);

  const firestore = useFirestore();
  const { toast } = useToast();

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

  const handleEdit = (subject: Subject) => {
    setSelectedSubject(subject);
    setIsFormOpen(true);
  };

  const handleDelete = (subject: Subject) => {
    setSelectedSubject(subject);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!firestore || !selectedSubject) return;
    const subjectDocRef = doc(firestore, 'subjects', selectedSubject.id);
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
        setSelectedSubject(null);
      });
  };

  return (
    <>
      <SubjectFormDialog
        isOpen={isFormOpen}
        onOpenChange={(open) => {
          setIsFormOpen(open);
          if (!open) setSelectedSubject(null);
        }}
        subject={selectedSubject}
        semesters={semesters ?? []}
      />
      <DeleteDialog 
        isOpen={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={confirmDelete}
        title="Delete Subject"
        description="Are you sure you want to delete this subject? This action cannot be undone."
      />
      <PageHeader
        title="Manage Subjects"
        description="Create, edit, and delete course subjects and their notes."
      >
        <Button onClick={() => setIsFormOpen(true)}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Subject
        </Button>
      </PageHeader>
      <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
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
                  <CardTitle className="text-lg">{subject.name}</CardTitle>
                  <CardDescription>{semesterMap.get(subject.semesterId) ?? 'Unknown Semester'}</CardDescription>
                </CardHeader>
                <CardContent>
                    <ul className="text-sm text-muted-foreground list-disc pl-5 mt-2 space-y-1">
                        {subject.notesUrl && <li><a href={subject.notesUrl} target="_blank"  rel="noopener noreferrer" className="hover:underline text-primary">Notes</a></li>}
                        {subject.pyqUrl && <li><a href={subject.pyqUrl} target="_blank"  rel="noopener noreferrer" className="hover:underline text-primary">PYQs</a></li>}
                        {subject.syllabusUrl && <li><a href={subject.syllabusUrl} target="_blank"  rel="noopener noreferrer" className="hover:underline text-primary">Syllabus</a></li>}
                        {subject.practicalUrl && <li><a href={subject.practicalUrl} target="_blank"  rel="noopener noreferrer" className="hover:underline text-primary">Practicals</a></li>}
                    </ul>
                    {!(subject.notesUrl || subject.pyqUrl || subject.syllabusUrl || subject.practicalUrl) && (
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
            <div className="text-center py-16">
                <h2 className="text-xl font-semibold">No Subjects Found</h2>
                <p className="mt-2 text-muted-foreground">Click "Add Subject" to create one.</p>
            </div>
        )}
      </div>
    </>
  );
}

    
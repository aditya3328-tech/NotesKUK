'use client';
import { useState } from 'react';
import Link from 'next/link';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Semester } from '@/lib/types';
import { PlusCircle, Edit, Trash2, Plus } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { SemesterFormDialog } from '@/components/admin/semester-dialog';
import { DeleteDialog } from '@/components/admin/delete-dialog';
import { deleteDoc, doc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export default function SemestersPage() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedSemester, setSelectedSemester] = useState<Semester | null>(null);

  const firestore = useFirestore();
  const { toast } = useToast();

  const semestersQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'semesters'), orderBy('name')) : null),
    [firestore]
  );
  const { data: semesters, isLoading } = useCollection<Semester>(semestersQuery);

  const handleEdit = (semester: Semester) => {
    setSelectedSemester(semester);
    setIsFormOpen(true);
  };

  const handleDelete = (semester: Semester) => {
    setSelectedSemester(semester);
    setIsDeleteDialogOpen(true);
  };
  
  const confirmDelete = async () => {
    if (!firestore || !selectedSemester) return;
    const semesterDocRef = doc(firestore, 'semesters', selectedSemester.id);
    deleteDoc(semesterDocRef)
      .then(() => {
        toast({ title: 'Success', description: 'Semester deleted successfully.' });
      })
      .catch(() => {
        const permissionError = new FirestorePermissionError({
          path: semesterDocRef.path,
          operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
      })
      .finally(() => {
        setIsDeleteDialogOpen(false);
        setSelectedSemester(null);
      });
  };

  return (
    <>
      <SemesterFormDialog
        isOpen={isFormOpen}
        onOpenChange={(open) => {
          setIsFormOpen(open);
          if (!open) setSelectedSemester(null);
        }}
        semester={selectedSemester}
      />
      <DeleteDialog 
        isOpen={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={confirmDelete}
        title="Delete Semester"
        description="Are you sure you want to delete this semester? This action cannot be undone."
      />
      <PageHeader
        title="Manage Semesters"
        description="Create, edit, and delete course semesters."
      >
        <Button onClick={() => setIsFormOpen(true)}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Semester
        </Button>
      </PageHeader>
      <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <Skeleton key={i} className="h-36 w-full" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {semesters?.map((semester) => (
              <Card key={semester.id} className="flex flex-col">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-lg">{semester.name}</CardTitle>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(semester)}>
                        <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDelete(semester)}>
                        <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="flex-grow flex items-end pt-4">
                    <Button asChild className="w-full" variant="secondary">
                        <Link href="/admin/subjects">
                            <Plus className="h-4 w-4 mr-2" /> Add Subject
                        </Link>
                    </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
        {!isLoading && semesters?.length === 0 && (
            <div className="text-center py-16">
                <h2 className="text-xl font-semibold">No Semesters Found</h2>
                <p className="mt-2 text-muted-foreground">Click "Add Semester" to create one.</p>
            </div>
        )}
      </div>
    </>
  );
}

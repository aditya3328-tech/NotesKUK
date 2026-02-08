'use client';
import { useState, useMemo } from 'react';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Note, Subject, Semester } from '@/lib/types';
import { PlusCircle, Edit, Trash2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { NoteFormDialog } from '@/components/admin/note-dialog';
import { DeleteDialog } from '@/components/admin/delete-dialog';
import { deleteDoc, doc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export default function NotesPage() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);

  const firestore = useFirestore();
  const { toast } = useToast();

  const notesQuery = useMemoFirebase(() => (firestore ? query(collection(firestore, 'notes'), orderBy('subjectId')) : null), [firestore]);
  const { data: notes, isLoading: notesLoading } = useCollection<Note>(notesQuery);

  const subjectsQuery = useMemoFirebase(() => (firestore ? collection(firestore, 'subjects') : null), [firestore]);
  const { data: subjects, isLoading: subjectsLoading } = useCollection<Subject>(subjectsQuery);
  
  const semestersQuery = useMemoFirebase(() => (firestore ? collection(firestore, 'semesters') : null), [firestore]);
  const { data: semesters, isLoading: semestersLoading } = useCollection<Semester>(semestersQuery);

  const isLoading = notesLoading || subjectsLoading || semestersLoading;

  const subjectMap = useMemo(() => {
    if (!subjects) return new Map();
    return new Map(subjects.map(s => [s.id, s.name]));
  }, [subjects]);

  const semesterMap = useMemo(() => {
    if (!semesters) return new Map();
    return new Map(semesters.map(s => [s.id, s.name]));
  }, [semesters]);

  const handleEdit = (note: Note) => {
    setSelectedNote(note);
    setIsFormOpen(true);
  };

  const handleDelete = (note: Note) => {
    setSelectedNote(note);
    setIsDeleteDialogOpen(true);
  };
  
  const confirmDelete = async () => {
    if (!firestore || !selectedNote) return;
    const noteDocRef = doc(firestore, 'notes', selectedNote.id);
    deleteDoc(noteDocRef)
      .then(() => {
        toast({ title: 'Success', description: 'Note deleted successfully.' });
      })
      .catch(() => {
        const permissionError = new FirestorePermissionError({
          path: noteDocRef.path,
          operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
      })
      .finally(() => {
        setIsDeleteDialogOpen(false);
        setSelectedNote(null);
      });
  };

  return (
    <>
      <NoteFormDialog
        isOpen={isFormOpen}
        onOpenChange={(open) => {
          setIsFormOpen(open);
          if (!open) setSelectedNote(null);
        }}
        note={selectedNote}
        semesters={semesters ?? []}
        subjects={subjects ?? []}
      />
      <DeleteDialog 
        isOpen={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={confirmDelete}
        title="Delete Note"
        description="Are you sure you want to delete this note bundle? This action cannot be undone."
      />
      <PageHeader
        title="Manage Notes"
        description="Add, edit, and delete note bundles for subjects."
      >
        <Button onClick={() => setIsFormOpen(true)}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Note Bundle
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
            {notes?.map((note) => (
              <Card key={note.id}>
                <CardHeader>
                  <CardTitle className="text-lg">{subjectMap.get(note.subjectId) ?? 'Unknown Subject'}</CardTitle>
                  <CardDescription>{semesterMap.get(note.semesterId) ?? 'Unknown Semester'}</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="text-sm text-muted-foreground list-disc pl-5 space-y-1">
                    {note.notesUrl && <li><a href={note.notesUrl} target="_blank" rel="noopener noreferrer" className="hover:underline text-primary">Notes Link</a></li>}
                    {note.pyqUrl && <li><a href={note.pyqUrl} target="_blank" rel="noopener noreferrer" className="hover:underline text-primary">PYQs Link</a></li>}
                    {note.syllabusUrl && <li><a href={note.syllabusUrl} target="_blank" rel="noopener noreferrer" className="hover:underline text-primary">Syllabus Link</a></li>}
                    {note.practicalUrl && <li><a href={note.practicalUrl} target="_blank" rel="noopener noreferrer" className="hover:underline text-primary">Practicals Link</a></li>}
                  </ul>
                  <div className="flex justify-end gap-2 mt-4">
                     <Button variant="ghost" size="icon" onClick={() => handleEdit(note)}>
                          <Edit className="h-4 w-4" />
                     </Button>
                     <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDelete(note)}>
                          <Trash2 className="h-4 w-4" />
                     </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
        {!isLoading && notes?.length === 0 && (
            <div className="text-center py-16">
                <h2 className="text-xl font-semibold">No Notes Found</h2>
                <p className="mt-2 text-muted-foreground">Click "Add Note Bundle" to create one.</p>
            </div>
        )}
      </div>
    </>
  );
}

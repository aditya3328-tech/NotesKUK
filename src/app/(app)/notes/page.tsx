'use client';

import { useState, useMemo } from 'react';
import { PageHeader } from '@/components/page-header';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Book, FileText, Link as LinkIcon } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { LoginDialog } from '@/components/auth/login-dialog';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Skeleton } from '@/components/ui/skeleton';

export default function NotesPage() {
  const { user, loading: authLoading } = useAuth();
  const [showLoginDialog, setShowLoginDialog] = useState(false);
  const firestore = useFirestore();

  const semestersQuery = useMemoFirebase(() => firestore ? query(collection(firestore, 'semesters'), orderBy('name')) : null, [firestore]);
  const { data: semesters, isLoading: semestersLoading } = useCollection(semestersQuery);

  const subjectsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'subjects') : null, [firestore]);
  const { data: subjects, isLoading: subjectsLoading } = useCollection(subjectsQuery);

  const notesQuery = useMemoFirebase(() => firestore ? collection(firestore, 'notes') : null, [firestore]);
  const { data: notes, isLoading: notesLoading } = useCollection(notesQuery);

  const isLoading = authLoading || semestersLoading || subjectsLoading || notesLoading;

  const semesterNotes = useMemo(() => {
    if (!semesters || !subjects || !notes) return [];

    return semesters.map(semester => {
        const semesterSubjects = subjects
            .filter(subject => subject.semesterId === semester.id)
            .map(subject => {
                const subjectNote = notes.find(note => note.subjectId === subject.id);
                return {
                    id: subject.id,
                    title: subject.name,
                    note: subjectNote,
                };
            });

        const semesterName = semester.name;
        const semesterNumberMatch = semesterName.match(/\d+/);
        const semesterNumber = semesterNumberMatch ? parseInt(semesterNumberMatch[0], 10) : 0;

        return {
            semester: semesterNumber,
            name: semesterName,
            id: semester.id,
            subjects: semesterSubjects,
        };
    }).sort((a, b) => a.semester - b.semester);
  }, [semesters, subjects, notes]);

  const handleOpenNote = (noteUrl: string) => {
    if (user) {
      window.open(noteUrl, '_blank', 'noopener,noreferrer');
    } else {
      setShowLoginDialog(true);
    }
  };

  return (
    <>
      <LoginDialog open={showLoginDialog} onOpenChange={setShowLoginDialog} />
      <PageHeader
        title="Structured Notes"
        description="Semester-wise notes for all your subjects."
      />
      <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          {isLoading ? (
             <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                {[...Array(6)].map((_, i) => (
                    <Card key={i}>
                        <CardHeader><Skeleton className="h-8 w-1/2" /></CardHeader>
                        <CardContent className="space-y-4">
                            <Skeleton className="h-10 w-full" />
                            <Skeleton className="h-10 w-full" />
                            <Skeleton className="h-10 w-full" />
                        </CardContent>
                    </Card>
                ))}
             </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
              {semesterNotes.map((semester) => (
                <Card key={semester.id} className="flex flex-col transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-4">
                      <Book className="h-6 w-6 text-primary" />
                      <span className="text-xl font-bold font-headline">
                        {semester.name}
                      </span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex-grow flex flex-col">
                    <div className="space-y-2 flex-grow">
                      {semester.subjects.map((subject) => (
                        <div
                          key={subject.id}
                          className="flex items-center justify-between p-3 rounded-md hover:bg-muted/50"
                        >
                          <div className="flex items-center gap-3 overflow-hidden">
                            <FileText className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                            <span className="font-medium text-sm truncate" title={subject.title}>{subject.title}</span>
                          </div>
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                size="sm"
                                variant="ghost"
                              >
                                Open
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-48 p-2">
                                <div className="grid gap-1">
                                    {subject.note?.notesUrl ? (
                                        <Button variant="ghost" className="p-2 h-auto justify-start text-sm" onClick={() => handleOpenNote(subject.note.notesUrl)}><LinkIcon className="h-4 w-4 mr-2"/>Notes</Button>
                                    ) : null}
                                    {subject.note?.pyqUrl ? (
                                        <Button variant="ghost" className="p-2 h-auto justify-start text-sm" onClick={() => handleOpenNote(subject.note.pyqUrl)}><LinkIcon className="h-4 w-4 mr-2"/>PYQs</Button>
                                    ) : null}
                                    {subject.note?.syllabusUrl ? (
                                        <Button variant="ghost" className="p-2 h-auto justify-start text-sm" onClick={() => handleOpenNote(subject.note.syllabusUrl)}><LinkIcon className="h-4 w-4 mr-2"/>Syllabus</Button>
                                    ) : null}
                                    {subject.note?.practicalUrl ? (
                                        <Button variant="ghost" className="p-2 h-auto justify-start text-sm" onClick={() => handleOpenNote(subject.note.practicalUrl)}><LinkIcon className="h-4 w-4 mr-2"/>Practicals</Button>
                                    ) : null}
                                    {!(subject.note?.notesUrl || subject.note?.pyqUrl || subject.note?.syllabusUrl || subject.note?.practicalUrl) && (
                                        <p className="p-2 text-xs text-muted-foreground text-center">No links available.</p>
                                    )}
                                </div>
                            </PopoverContent>
                          </Popover>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

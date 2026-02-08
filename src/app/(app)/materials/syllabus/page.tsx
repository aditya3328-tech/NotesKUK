'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { PageHeader } from '@/components/page-header';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { BookCopy, FileText, PlusCircle } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { LoginDialog } from '@/components/auth/login-dialog';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { Semester, Subject } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';

export default function SyllabusPage() {
  const { user, loading: authLoading, profile } = useAuth();
  const [showLoginDialog, setShowLoginDialog] = useState(false);
  const firestore = useFirestore();

  const semestersQuery = useMemoFirebase(() => (firestore ? query(collection(firestore, 'semesters'), orderBy('name')) : null), [firestore]);
  const { data: semesters, isLoading: semestersLoading } = useCollection<Semester>(semestersQuery);

  const subjectsQuery = useMemoFirebase(() => (firestore ? collection(firestore, 'subjects') : null), [firestore]);
  const { data: subjects, isLoading: subjectsLoading } = useCollection<Subject>(subjectsQuery);

  const isLoading = authLoading || semestersLoading || subjectsLoading;

  const semesterContent = useMemo(() => {
    if (!semesters || !subjects) return [];

    return semesters
      .map(semester => {
        const semesterSubjects = subjects.filter(
          subject => subject.semesterId === semester.id && subject.syllabusUrl
        );

        return {
          name: semester.name,
          id: semester.id,
          subjects: semesterSubjects,
        };
      })
      .filter(s => s.subjects.length > 0)
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
  }, [semesters, subjects]);

  const handleViewSyllabus = (url: string) => {
    if (user) {
      window.open(url, '_blank', 'noopener,noreferrer');
    } else {
      setShowLoginDialog(true);
    }
  };

  return (
    <>
      <LoginDialog open={showLoginDialog} onOpenChange={setShowLoginDialog} />
      <PageHeader
        title="Syllabus"
        description="Download the official syllabus for all subjects."
      >
        {profile?.role === 'admin' && (
          <Button asChild>
            <Link href="/admin/subjects">
              <PlusCircle className="mr-2 h-4 w-4" />
              Add Syllabus
            </Link>
          </Button>
        )}
      </PageHeader>
      <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} className="h-40 w-full" />
              ))}
            </div>
          ) : semesterContent.length > 0 ? (
            <Accordion type="single" collapsible className="w-full space-y-4">
              {semesterContent.map(semester => (
                <Card key={semester.id} className="overflow-hidden border-primary/20 border-2">
                  <AccordionItem value={semester.id} className="border-b-0">
                    <AccordionTrigger className="p-6 bg-card hover:no-underline hover:bg-muted/50 data-[state=open]:bg-muted/50">
                      <div className="flex items-center gap-4">
                        <BookCopy className="h-6 w-6 text-primary" />
                        <span className="text-xl font-bold font-headline">
                          {semester.name}
                        </span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="p-6 pt-0">
                      <div className="space-y-2">
                        {semester.subjects.map(subject => (
                          <div
                            key={subject.id}
                            className="flex items-center justify-between p-3 rounded-md -mx-3 hover:bg-muted/50"
                          >
                            <div className="flex items-center gap-3 overflow-hidden">
                              <FileText className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                              <span
                                className="font-medium text-sm truncate"
                                title={subject.name}
                              >
                                {subject.name}
                              </span>
                            </div>
                            {subject.syllabusUrl && (
                                <Button
                                    size="sm"
                                    onClick={() => handleViewSyllabus(subject.syllabusUrl!)}
                                >
                                    View
                                </Button>
                            )}
                          </div>
                        ))}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </Card>
              ))}
            </Accordion>
          ) : (
            <Card>
              <CardContent className="pt-6 text-center">
                <p className="text-muted-foreground">
                  Syllabus content is not yet available. Please check back later.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}

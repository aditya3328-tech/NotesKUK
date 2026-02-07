'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/page-header';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Book, FileText } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { LoginDialog } from '@/components/auth/login-dialog';

const semesterNotes = [
  {
    semester: 1,
    subjects: [
      { id: 's1-bio', title: 'Biology', noteUrl: '#' },
      {
        id: 's1-cle',
        title: 'Communication & Language Enhancement (CLE)',
        noteUrl: '#',
      },
      {
        id: 's1-egd',
        title: 'Engineering Graphics & Design (EGD)',
        noteUrl: '#',
      },
      { id: 's1-chem', title: 'Engineering Chemistry', noteUrl: '#' },
      { id: 's1-math1', title: 'Mathematics-I', noteUrl: '#' },
      {
        id: 's1-pps',
        title: 'Programming for Problem Solving (PPS)',
        noteUrl: '#',
      },
      { id: 's1-scp', title: 'Semiconductor Physics', noteUrl: '#' },
    ],
  },
  {
    semester: 2,
    subjects: [
      { id: 's2-eng', title: 'English', noteUrl: '#' },
      { id: 's2-math2', title: 'Mathematics-II', noteUrl: '#' },
      { id: 's2-phy', title: 'Physics', noteUrl: '#' },
      { id: 's2-bee', title: 'Basic Electrical Engineering', noteUrl: '#' },
      {
        id: 's2-workshop',
        title: 'Workshop/Manufacturing Practices',
        noteUrl: '#',
      },
    ],
  },
  {
    semester: 3,
    subjects: [
      { id: 's3-dsa', title: 'Data Structure & Algorithms', noteUrl: '#' },
      { id: 's3-oops', title: 'Object Oriented Programming', noteUrl: '#' },
      { id: 's3-de', title: 'Digital Electronics', noteUrl: '#' },
      { id: 's3-math3', title: 'Mathematics-III', noteUrl: '#' },
    ],
  },
  {
    semester: 4,
    subjects: [
      { id: 's4-os', title: 'Operating Systems', noteUrl: '#' },
      { id: 's4-dbms', title: 'Database Management Systems', noteUrl: '#' },
      {
        id: 's4-coa',
        title: 'Computer Organization & Architecture',
        noteUrl: '#',
      },
      { id: 's4-se', title: 'Software Engineering', noteUrl: '#' },
    ],
  },
];

export default function NotesPage() {
  const { user } = useAuth();
  const [showLoginDialog, setShowLoginDialog] = useState(false);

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
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
            {semesterNotes.map(({ semester, subjects }) => (
              <Card key={semester} className="flex flex-col transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                <CardHeader>
                  <CardTitle className="flex items-center gap-4">
                    <Book className="h-6 w-6 text-primary" />
                    <span className="text-xl font-bold font-headline">
                      Semester {semester}
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex-grow flex flex-col">
                  <div className="space-y-2 flex-grow">
                    {subjects.map((subject) => (
                      <div
                        key={subject.id}
                        className="flex items-center justify-between p-3 rounded-md hover:bg-muted/50"
                      >
                        <div className="flex items-center gap-3 overflow-hidden">
                          <FileText className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                          <span className="font-medium text-sm truncate" title={subject.title}>{subject.title}</span>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleOpenNote(subject.noteUrl)}
                        >
                          Open
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

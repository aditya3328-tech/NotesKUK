'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/page-header';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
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
        { id: 's4-coa', title: 'Computer Organization & Architecture', noteUrl: '#' },
        { id: 's4-se', title: 'Software Engineering', noteUrl: '#' },
    ]
  }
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
        <div className="max-w-4xl mx-auto">
          <Accordion type="single" collapsible className="w-full space-y-4">
            {semesterNotes.map(({ semester, subjects }) => (
              <AccordionItem
                key={semester}
                value={`semester-${semester}`}
                className="border-none rounded-lg bg-card shadow-sm"
              >
                <AccordionTrigger className="px-6 py-4 hover:no-underline">
                  <div className="flex items-center gap-4">
                    <Book className="h-6 w-6 text-primary" />
                    <span className="text-xl font-bold font-headline">
                      Semester {semester}
                    </span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-6 pb-4">
                  <div className="space-y-2">
                    {subjects.map((subject) => (
                      <div
                        key={subject.id}
                        className="flex items-center justify-between p-3 rounded-md hover:bg-muted/50"
                      >
                        <div className="flex items-center gap-3">
                          <FileText className="h-5 w-5 text-muted-foreground" />
                          <span className="font-medium">{subject.title}</span>
                        </div>
                        <Button
                          size="sm"
                          onClick={() => handleOpenNote(subject.noteUrl)}
                        >
                          Open
                        </Button>
                      </div>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </>
  );
}

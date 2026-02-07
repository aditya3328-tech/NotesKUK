'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/page-header';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Search, FileText } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { LoginDialog } from '@/components/auth/login-dialog';

const notes = [
  {
    id: 1,
    title: 'Semester 1: Calculus Notes',
    description: 'A comprehensive guide to the fundamentals of calculus, including limits, derivatives, and integrals.',
    level: 'Beginner',
    category: 'Math',
    noteUrl: '#',
  },
  {
    id: 2,
    title: 'Semester 3: Data Structures Notes',
    description: 'An in-depth look at common data structures and algorithms for software development using C++.',
    level: 'Medium',
    category: 'CSE',
    noteUrl: '#',
  },
  {
    id: 3,
    title: 'Semester 2: Physics Notes',
    description: 'Covering mechanics, thermodynamics, and electromagnetism. Perfect for first-year students.',
    level: 'Beginner',
    category: 'Science',
    noteUrl: '#',
  },
  {
    id: 4,
    title: 'Semester 4: Civil Engineering Basics',
    description: 'An introductory course on the principles of structural analysis and design.',
    level: 'Beginner',
    category: 'Engineering',
    noteUrl: '#',
  },
  {
    id: 5,
    title: 'Semester 1: World History',
    description: 'Explore the history of ancient civilizations from Mesopotamia to the Roman Empire.',
    level: 'Beginner',
    category: 'Humanities',
    noteUrl: '#',
  },
  {
    id: 6,
    title: 'Semester 5: Advanced Algorithms',
    description: 'A deep dive into advanced algorithmic concepts, including dynamic programming and graph theory.',
    level: 'Advanced',
    category: 'CSE',
    noteUrl: '#',
  },
];

export default function NotesPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('All');
  const { user } = useAuth();
  const [showLoginDialog, setShowLoginDialog] = useState(false);

  const categories = ['All', 'Math', 'Science', 'CSE', 'Engineering', 'Humanities'];

  const filteredNotes = notes.filter(note => {
    const matchesCategory = category === 'All' || note.category === category;
    const matchesSearch = note.title.toLowerCase().includes(searchTerm.toLowerCase()) || note.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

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
      <div className="flex-1 overflow-auto">
        <div className="p-4 sm:p-6 lg:p-8">
            <div className="flex flex-col md:flex-row gap-4 mb-8">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                        placeholder="Search notes by title or description..."
                        className="pl-10"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <Tabs value={category} onValueChange={setCategory} className="w-full md:w-auto">
                    <TabsList className="grid w-full grid-cols-3 sm:grid-cols-6 md:w-auto md:grid-cols-none md:flex">
                        {categories.map(cat => (
                             <TabsTrigger key={cat} value={cat}>{cat}</TabsTrigger>
                        ))}
                    </TabsList>
                </Tabs>
            </div>

            {filteredNotes.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filteredNotes.map(note => (
                        <Card key={note.id} className="flex flex-col transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                            <CardHeader>
                                <div className="flex justify-between items-start gap-2">
                                    <CardTitle className="text-xl font-headline">{note.title}</CardTitle>
                                    <Badge 
                                        variant={
                                            note.level === 'Beginner' ? 'secondary' :
                                            note.level === 'Medium' ? 'default' : 'destructive'
                                        }
                                        className="whitespace-nowrap flex-shrink-0"
                                    >
                                        {note.level}
                                    </Badge>
                                </div>
                                <CardDescription className="!mt-2 text-accent font-semibold">{note.category}</CardDescription>
                            </CardHeader>
                            <CardContent className="flex-grow">
                                <p className="text-muted-foreground text-sm">{note.description}</p>
                            </CardContent>
                            <CardFooter>
                                <Button onClick={() => handleOpenNote(note.noteUrl)} className="w-full font-semibold">
                                    View Notes <FileText className="ml-2 h-4 w-4" />
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="text-center py-16">
                    <FileText className="mx-auto h-12 w-12 text-muted-foreground" />
                    <h2 className="mt-4 text-xl font-semibold">No Notes Found</h2>
                    <p className="mt-2 text-muted-foreground">
                        {searchTerm ? `Your search for "${searchTerm}" ` : 'There are no notes '} 
                        in the "{category}" category.
                    </p>
                </div>
            )}
        </div>
      </div>
    </>
  );
}

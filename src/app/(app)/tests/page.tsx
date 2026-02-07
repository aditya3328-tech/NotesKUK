'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/page-header';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Search, ClipboardList } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { LoginDialog } from '@/components/auth/login-dialog';

const tests = [
  {
    id: 1,
    title: 'Calculus Mock Test 1',
    description: 'Test your knowledge on limits and derivatives. 20 questions, 30 minutes.',
    level: 'Beginner',
    category: 'Math',
    testUrl: '#',
  },
  {
    id: 2,
    title: 'Data Structures Quiz',
    description: 'A quick quiz on arrays, linked lists, and stacks.',
    level: 'Medium',
    category: 'CSE',
    testUrl: '#',
  },
  {
    id: 3,
    title: 'Physics Mid-Term Exam',
    description: 'A comprehensive exam covering all topics from the first half of the semester.',
    level: 'Medium',
    category: 'Science',
    testUrl: '#',
  },
];

export default function TestsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('All');
  const { user } = useAuth();
  const [showLoginDialog, setShowLoginDialog] = useState(false);

  const categories = ['All', 'Math', 'Science', 'CSE', 'Engineering', 'Humanities'];

  const filteredTests = tests.filter(test => {
    const matchesCategory = category === 'All' || test.category === category;
    const matchesSearch = test.title.toLowerCase().includes(searchTerm.toLowerCase()) || test.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleStartTest = (testUrl: string) => {
    if (user) {
      window.open(testUrl, '_blank', 'noopener,noreferrer');
    } else {
      setShowLoginDialog(true);
    }
  };

  return (
    <>
      <LoginDialog open={showLoginDialog} onOpenChange={setShowLoginDialog} />
      <PageHeader
        title="Quizzes & Tests"
        description="Test your knowledge and prepare for exams."
      />
      <div className="flex-1 overflow-auto">
        <div className="p-4 sm:p-6 lg:p-8">
            <div className="flex flex-col md:flex-row gap-4 mb-8">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                        placeholder="Search tests by title or description..."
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

            {filteredTests.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filteredTests.map(test => (
                        <Card key={test.id} className="flex flex-col transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                            <CardHeader>
                                <div className="flex justify-between items-start gap-2">
                                    <CardTitle className="text-xl font-headline">{test.title}</CardTitle>
                                    <Badge 
                                        variant={
                                            test.level === 'Beginner' ? 'secondary' :
                                            test.level === 'Medium' ? 'default' : 'destructive'
                                        }
                                        className="whitespace-nowrap flex-shrink-0"
                                    >
                                        {test.level}
                                    </Badge>
                                </div>
                                <CardDescription className="!mt-2 text-accent font-semibold">{test.category}</CardDescription>
                            </CardHeader>
                            <CardContent className="flex-grow">
                                <p className="text-muted-foreground text-sm">{test.description}</p>
                            </CardContent>
                            <CardFooter>
                                <Button onClick={() => handleStartTest(test.testUrl)} className="w-full font-semibold">
                                    Start Test <ClipboardList className="ml-2 h-4 w-4" />
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="text-center py-16">
                    <ClipboardList className="mx-auto h-12 w-12 text-muted-foreground" />
                    <h2 className="mt-4 text-xl font-semibold">No Tests Found</h2>
                    <p className="mt-2 text-muted-foreground">
                        {searchTerm ? `Your search for "${searchTerm}" ` : 'There are no tests '} 
                        in the "{category}" category.
                    </p>
                </div>
            )}
        </div>
      </div>
    </>
  );
}

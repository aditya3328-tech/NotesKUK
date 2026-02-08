'use client';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { BookOpen, FileText, PlayCircle, NotebookText } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function AdminDashboardPage() {
  const firestore = useFirestore();

  const semestersQuery = useMemoFirebase(() => firestore ? collection(firestore, 'semesters') : null, [firestore]);
  const subjectsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'subjects') : null, [firestore]);
  const notesQuery = useMemoFirebase(() => firestore ? collection(firestore, 'notes') : null, [firestore]);
  const videosQuery = useMemoFirebase(() => firestore ? collection(firestore, 'videos') : null, [firestore]);

  const { data: semesters, isLoading: semestersLoading } = useCollection(semestersQuery);
  const { data: subjects, isLoading: subjectsLoading } = useCollection(subjectsQuery);
  const { data: notes, isLoading: notesLoading } = useCollection(notesQuery);
  const { data: videos, isLoading: videosLoading } = useCollection(videosQuery);

  const isLoading = semestersLoading || subjectsLoading || notesLoading || videosLoading;

  const stats = [
    { title: 'Total Semesters', value: semesters?.length ?? 0, icon: BookOpen },
    { title: 'Total Subjects', value: subjects?.length ?? 0, icon: NotebookText },
    { title: 'Total Notes', value: notes?.length ?? 0, icon: FileText },
    { title: 'Total Videos', value: videos?.length ?? 0, icon: PlayCircle },
  ];

  return (
    <>
      <PageHeader
        title="Admin Dashboard"
        description="Manage users, content, and settings from one place."
      />
      <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {isLoading
            ? [...Array(4)].map((_, i) => (
                <Card key={i}>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <Skeleton className="h-5 w-24" />
                    <Skeleton className="h-4 w-4" />
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-8 w-12" />
                  </CardContent>
                </Card>
              ))
            : stats.map((stat) => (
                <Card key={stat.title}>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                      {stat.title}
                    </CardTitle>
                    <stat.icon className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stat.value}</div>
                  </CardContent>
                </Card>
              ))}
        </div>
        <div className="mt-8 grid gap-8 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                No recent activity to display.
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Quick Links</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Navigate to management sections from the sidebar.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}

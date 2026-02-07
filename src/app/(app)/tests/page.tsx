'use client';
import { PageHeader } from '@/components/page-header';
import { ClipboardList } from 'lucide-react';

export default function TestsPage() {
  return (
    <>
      <PageHeader
        title="Quizzes & Tests"
        description="Test your knowledge and prepare for exams."
      />
      <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
        <div className="text-center">
            <ClipboardList className="mx-auto h-12 w-12 text-muted-foreground" />
            <h2 className="mt-4 text-xl font-semibold">Coming Soon</h2>
            <p className="mt-2 text-muted-foreground">This section is under construction. Check back later for quizzes and tests!</p>
        </div>
      </div>
    </>
  );
}

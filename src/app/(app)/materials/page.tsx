'use client';
import { PageHeader } from '@/components/page-header';
import { BookOpen } from 'lucide-react';

export default function MaterialsPage() {
  return (
    <>
      <PageHeader
        title="Study Materials"
        description="Access a vast library of PDFs and resources."
      />
      <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
        <div className="text-center">
            <BookOpen className="mx-auto h-12 w-12 text-muted-foreground" />
            <h2 className="mt-4 text-xl font-semibold">Coming Soon</h2>
            <p className="mt-2 text-muted-foreground">This section is under construction. Check back later for study materials!</p>
        </div>
      </div>
    </>
  );
}

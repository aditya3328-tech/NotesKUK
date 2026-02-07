'use client';
import { PageHeader } from '@/components/page-header';
import { FileText } from 'lucide-react';

export default function NotesPage() {
  return (
    <>
      <PageHeader
        title="Structured Notes"
        description="Semester-wise notes for all your subjects."
      />
      <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
        <div className="text-center">
            <FileText className="mx-auto h-12 w-12 text-muted-foreground" />
            <h2 className="mt-4 text-xl font-semibold">Coming Soon</h2>
            <p className="mt-2 text-muted-foreground">This section is under construction. Check back later for structured notes!</p>
        </div>
      </div>
    </>
  );
}

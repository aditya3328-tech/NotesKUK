'use client';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Info, ArrowRight } from 'lucide-react';

export default function NotesPage() {

  return (
    <>
      <PageHeader
        title="Manage Notes"
        description="This section has been deprecated."
      />
      <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
        <Card className="max-w-2xl mx-auto">
          <CardContent className="pt-6 text-center">
            <Info className="mx-auto h-12 w-12 text-blue-500" />
            <h2 className="mt-4 text-2xl font-bold">Notes are now managed within Subjects</h2>
            <p className="mt-2 text-muted-foreground">
                To simplify content management, all resource links, including Notes, Syllabus, and YouTube videos, are now handled directly on the "Manage Subjects" page.
            </p>
            <Button asChild className="mt-6">
                <Link href="/admin/subjects">
                    Go to Manage Subjects
                    <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </>
  );
}

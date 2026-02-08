'use client';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent } from '@/components/ui/card';

export default function SyllabusPage() {
  return (
    <>
      <PageHeader
        title="Syllabus"
        description="Download the official syllabus for all subjects."
      />
      <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
        <Card>
          <CardContent className="pt-6">
            <p className="text-muted-foreground">
              Syllabus content is not yet available. Please check back later.
            </p>
          </CardContent>
        </Card>
      </div>
    </>
  );
}

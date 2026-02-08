'use client';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent } from '@/components/ui/card';

export default function PyqPage() {
  return (
    <>
      <PageHeader
        title="Previous Year Questions (PYQ)"
        description="Access a repository of previous year question papers."
      />
      <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
        <Card>
          <CardContent className="pt-6">
            <p className="text-muted-foreground">
              Previous year question papers are not yet available. Please check back later.
            </p>
          </CardContent>
        </Card>
      </div>
    </>
  );
}

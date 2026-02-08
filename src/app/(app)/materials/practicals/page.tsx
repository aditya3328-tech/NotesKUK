'use client';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent } from '@/components/ui/card';

export default function PracticalsPage() {
  return (
    <>
      <PageHeader
        title="Practicals"
        description="Find practical files, lab manuals, and viva questions."
      />
      <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
        <Card>
          <CardContent className="pt-6">
            <p className="text-muted-foreground">
              Practical materials are not yet available. Please check back later.
            </p>
          </CardContent>
        </Card>
      </div>
    </>
  );
}

'use client';
import { PageHeader } from '@/components/page-header';
import { PlayCircle } from 'lucide-react';

export default function VideosPage() {
  return (
    <>
      <PageHeader
        title="Video Lectures"
        description="Curated video content to supplement your learning."
      />
      <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
        <div className="text-center">
            <PlayCircle className="mx-auto h-12 w-12 text-muted-foreground" />
            <h2 className="mt-4 text-xl font-semibold">Coming Soon</h2>
            <p className="mt-2 text-muted-foreground">This section is under construction. Check back later for video lectures!</p>
        </div>
      </div>
    </>
  );
}

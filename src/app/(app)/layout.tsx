'use client';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { usePathname } from 'next/navigation';
import { Header } from '@/components/layout/header';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminPage = pathname.startsWith('/admin');

  // Admin pages use the sidebar layout for sub-navigation
  if (isAdminPage) {
    return (
      <div className="flex min-h-screen">
        <AppSidebar />
        <main className="flex-1 flex flex-col pl-0 md:pl-64">
          {children}
        </main>
      </div>
    );
  }

  // All other student-facing app pages use the header layout
  const isVideoPlayerPage = pathname.startsWith('/videos/') && pathname.split('/').length > 2;

  if (isVideoPlayerPage) {
    // Special layout for the immersive video player
    return (
      <div className="flex flex-col min-h-screen bg-zinc-950 text-gray-200">
          <Header />
          <main className="flex-1 flex items-start p-4 sm:p-6 lg:p-8">
             {children}
          </main>
      </div>
    );
  }

  // Standard layout for other student pages
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1 flex flex-col">
        {children}
      </main>
    </div>
  );
}

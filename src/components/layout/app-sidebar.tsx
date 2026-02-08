'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import {
  Home,
  LayoutDashboard,
  BookOpen,
  FileText,
  PlayCircle,
  ClipboardList,
  PanelLeft,
  Settings,
  Users,
  NotebookText,
  ClipboardCheck,
} from 'lucide-react';

import { Logo } from '@/components/logo';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { UserButton } from '../auth/user-button';
import { useAuth } from '@/hooks/use-auth';
import { Separator } from '../ui/separator';

const navItems = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/materials', label: 'Material', icon: BookOpen },
  { href: '/notes', label: 'Notes', icon: FileText },
  { href: '/videos', label: 'Videos', icon: PlayCircle },
  { href: '/tests', label: 'Test', icon: ClipboardList },
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/settings', label: 'Settings', icon: Settings },
];

const adminNavItems = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/semesters', label: 'Manage Semesters', icon: BookOpen },
  { href: '/admin/subjects', label: 'Manage Subjects', icon: NotebookText },
  { href: '/admin/syllabus', label: 'Manage Syllabus', icon: FileText },
  { href: '/admin/videos', label: 'Manage Videos', icon: PlayCircle },
  { href: '/admin/tests', label: 'Test', icon: ClipboardCheck },
  { href: '/admin/users', label: 'Users', icon: Users },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { profile } = useAuth();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const isNavItemActive = (href: string) => {
    // Exact match for root page.
    if (href === '/') {
        return pathname === '/';
    }
    // Partial match for all other pages.
    return pathname.startsWith(href);
  }

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="border-b p-4">
        <Link href="/" className="flex items-center gap-2">
            <Logo />
            {profile?.role === 'admin' && pathname.startsWith('/admin') && <span className="font-semibold text-muted-foreground">Admin</span>}
        </Link>
      </div>
      <nav className="flex-1 space-y-1 p-2">
        <p className="px-2 py-1 text-xs font-semibold text-muted-foreground/80">Student</p>
        {navItems.map((item) => (
          <Button
            key={item.label}
            asChild
            variant={isNavItemActive(item.href) ? 'secondary' : 'ghost'}
            className="w-full justify-start"
          >
            <Link href={item.href}>
              <item.icon className="mr-4 h-5 w-5" />
              {item.label}
            </Link>
          </Button>
        ))}
         {profile?.role === 'admin' && (
          <>
            <Separator className="my-2" />
            <p className="px-2 py-1 text-xs font-semibold text-muted-foreground/80">Admin</p>
            {adminNavItems.map((item) => (
              <Button
                key={item.label}
                asChild
                variant={isNavItemActive(item.href) ? 'secondary' : 'ghost'}
                className="w-full justify-start"
              >
                <Link href={item.href}>
                  <item.icon className="mr-4 h-5 w-5" />
                  {item.label}
                </Link>
              </Button>
            ))}
          </>
        )}
      </nav>
      <div className="mt-auto border-t p-4 flex flex-col gap-4">
        <div className="flex items-center gap-3">
            <UserButton />
            <div className="flex flex-col">
                <p className="text-sm font-medium leading-none">{profile?.displayName}</p>
                <p className="text-xs leading-none text-muted-foreground">{profile?.email}</p>
            </div>
        </div>
      </div>
    </div>
  );


  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r bg-background md:flex">
        {sidebarContent}
      </aside>
      <header className="md:hidden sticky top-0 flex h-16 items-center gap-4 border-b bg-background px-4 sm:px-6 z-50">
        {isClient ? (
          <Sheet>
              <SheetTrigger asChild>
                <Button size="icon" variant="outline">
                  <PanelLeft className="h-5 w-5" />
                  <span className="sr-only">Toggle Menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0 w-64">
                {sidebarContent}
              </SheetContent>
            </Sheet>
          ) : (
            <div className="h-10 w-10" />
          )
        }
        <div className="flex-1">
            <Link href="/" className="flex items-center gap-2">
            <Logo />
                {profile?.role === 'admin' && pathname.startsWith('/admin') && <span className="font-semibold text-muted-foreground">Admin</span>}
            </Link>
        </div>
        <UserButton/>
      </header>
    </>
  );
}

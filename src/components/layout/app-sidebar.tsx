'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  LayoutDashboard,
  BookOpen,
  FileText,
  PlayCircle,
  ClipboardList,
  User,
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
  { href: '/settings', label: 'Profile', icon: User },
];

const adminNavItems = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/semesters', label: 'Semesters', icon: BookOpen },
  { href: '/admin/subjects', label: 'Subjects', icon: NotebookText },
  { href: '/admin/notes', label: 'Notes', icon: FileText },
  { href: '/admin/videos', label: 'Videos', icon: PlayCircle },
  { href: '/admin/tests', label: 'Quizzes', icon: ClipboardCheck },
  { href: '/admin/users', label: 'Users', icon: Users },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { profile } = useAuth();

  const isNavItemActive = (href: string) => {
    if (href === '/') return pathname === href;
    return pathname.startsWith(href);
  }

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="border-b p-4">
        <Logo />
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
      <div className="mt-auto border-t p-4">
        <UserButton />
      </div>
    </div>
  );


  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-10 hidden w-64 flex-col border-r bg-background md:flex">
        {sidebarContent}
      </aside>
      <header className="md:hidden sticky top-0 flex h-16 items-center gap-4 border-b bg-background px-4 sm:px-6 z-10">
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
          <div className="flex-1">
             <Logo />
          </div>
          <UserButton/>
      </header>
    </>
  );
}

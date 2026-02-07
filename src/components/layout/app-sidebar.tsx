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
  LogOut,
  Shield,
} from 'lucide-react';

import { Logo } from '@/components/logo';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { UserButton } from '../auth/user-button';
import { useAuth } from '@/hooks/use-auth';


const navItems = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/materials', label: 'Material', icon: BookOpen },
  { href: '/notes', label: 'Notes', icon: FileText },
  { href: '/videos', label: 'Videos', icon: PlayCircle },
  { href: '/tests', label: 'Test', icon: ClipboardList },
  { href: '/settings', label: 'Profile', icon: User },
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { profile } = useAuth();

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="border-b p-4">
        <Logo />
      </div>
      <nav className="flex-1 space-y-2 p-4">
        {navItems.map((item) => (
          <Button
            key={item.label}
            asChild
            variant={item.href === '/' ? (pathname === item.href ? 'secondary' : 'ghost') : (pathname.startsWith(item.href) ? 'secondary' : 'ghost')}
            className="w-full justify-start"
          >
            <Link href={item.href}>
              <item.icon className="mr-4 h-5 w-5" />
              {item.label}
            </Link>
          </Button>
        ))}
         {profile?.role === 'admin' && (
          <Button
            asChild
            variant={pathname.startsWith('/admin') ? 'secondary' : 'ghost'}
            className="w-full justify-start"
          >
            <Link href="/admin">
              <Shield className="mr-4 h-5 w-5 text-destructive" />
              Admin
            </Link>
          </Button>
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

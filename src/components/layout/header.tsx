'use client';

import { useState, useEffect } from 'react';
import { Logo } from '@/components/logo';
import { UserButton } from '@/components/auth/user-button';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import {
  PanelLeft,
  Home,
  LayoutDashboard,
  BookOpen,
  FileText,
  PlayCircle,
  ClipboardList,
  Settings,
} from 'lucide-react';
import { usePathname } from 'next/navigation';

const navLinks = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/materials', label: 'Material', icon: BookOpen },
  { href: '/notes', label: 'Notes', icon: FileText },
  { href: '/videos', label: 'Videos', icon: PlayCircle },
  { href: '/tests', label: 'Test', icon: ClipboardList },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on navigation
  useEffect(() => {
    if (mobileMenuOpen) {
      setMobileMenuOpen(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const isTransparent = (pathname === '/' || (pathname.startsWith('/videos/') && pathname.split('/').length > 2)) && !isScrolled;

  const NavContent = () => (
    <nav className="flex flex-col gap-2 p-4">
      {navLinks.map((link) => (
        <Button
          key={link.href}
          asChild
          variant={pathname.startsWith(link.href) && link.href !== '/' || pathname === '/' && link.href === '/' ? 'secondary' : 'ghost'}
          className="justify-start"
        >
          <Link href={link.href}>
            <link.icon className="mr-2 h-4 w-4" />
            {link.label}
          </Link>
        </Button>
      ))}
    </nav>
  );

  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full transition-all duration-300',
        isTransparent ? 'bg-transparent' : 'bg-background/80 backdrop-blur-sm border-b'
      )}
    >
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="md:hidden">
              <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className={cn(isTransparent ? 'text-white hover:bg-white/10 hover:text-white' : '')}>
                    <PanelLeft className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="p-0 w-72">
                  <div className="p-4 border-b">
                    <Link href="/">
                      <Logo />
                    </Link>
                  </div>
                  <NavContent />
                </SheetContent>
              </Sheet>
            </div>
            <Link href="/">
              <Logo className={cn(isTransparent ? 'text-white' : 'text-foreground')} />
            </Link>
          </div>

          <nav className="hidden md:flex items-center space-x-6 text-sm font-medium">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'transition-colors hover:text-primary',
                  isTransparent ? 'text-primary-foreground/80 hover:text-white' : 'text-foreground',
                  pathname.startsWith(link.href) && link.href !== '/' || pathname === '/' && link.href === '/' ? 'text-primary font-semibold' : ''
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <UserButton />
        </div>
      </div>
    </header>
  );
}

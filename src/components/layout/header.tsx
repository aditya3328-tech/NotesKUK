'use client';

import { useState, useEffect } from 'react';
import { Logo } from '@/components/logo';
import { UserButton } from '@/components/auth/user-button';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth';
import { LoginDialog } from '../auth/login-dialog';

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/materials', label: 'Material' },
  { href: '/notes', label: 'Notes' },
  { href: '/videos', label: 'Videos' },
  { href: '/tests', label: 'Test' },
  { href: '/settings', label: 'Profile' },
  { href: '/dashboard', label: 'Dashboard' },
];

const protectedRoutes = ['/materials', '/notes', '/videos', '/tests', '/settings', '/dashboard'];

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const { user } = useAuth();
  const [showLoginDialog, setShowLoginDialog] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleProtectedLinkClick = (e: React.MouseEvent, href: string) => {
    if (protectedRoutes.includes(href) && !user) {
      e.preventDefault();
      setShowLoginDialog(true);
    }
  };

  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full transition-all duration-300',
        isScrolled ? 'bg-background/80 backdrop-blur-sm border-b' : 'bg-transparent'
      )}
    >
      <LoginDialog open={showLoginDialog} onOpenChange={setShowLoginDialog} />
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <Logo className={isScrolled ? 'text-foreground' : 'text-white'} />
          <nav className="hidden md:flex items-center space-x-6 text-sm font-medium">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={(e) => handleProtectedLinkClick(e, link.href)}
                className={cn(
                  'transition-colors hover:text-primary',
                  isScrolled ? 'text-foreground' : 'text-primary-foreground/80 hover:text-white'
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

'use client';

import { useState, useEffect } from 'react';
import { Logo } from '@/components/logo';
import { UserButton } from '@/components/auth/user-button';
import { cn } from '@/lib/utils';
import Link from 'next/link';

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/materials', label: 'Material' },
  { href: '/notes', label: 'Notes' },
  { href: '/videos', label: 'Videos' },
  { href: '/tests', label: 'Test' },
  { href: '/settings', label: 'Profile' },
  { href: '/dashboard', label: 'Dashboard' },
];

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full transition-all duration-300',
        isScrolled ? 'bg-background/80 backdrop-blur-sm border-b' : 'bg-transparent'
      )}
    >
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <Link href="/">
            <Logo className={isScrolled ? 'text-foreground' : 'text-white'} />
          </Link>
          <nav className="hidden md:flex items-center space-x-6 text-sm font-medium">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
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

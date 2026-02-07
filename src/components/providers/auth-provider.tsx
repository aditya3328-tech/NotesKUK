'use client';

import type { User } from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { createContext, useEffect, useState, ReactNode } from 'react';
import type { AppUser } from '@/lib/types';
import { usePathname, useRouter } from 'next/navigation';

type AuthContextType = {
  user: User | null;
  profile: AppUser | null;
  loading: boolean;
};

export const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  loading: true,
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      setLoading(true);
      setUser(user);
      if (!user) {
        setProfile(null);
        setLoading(false);
      }
    });
    return () => unsubscribeAuth();
  }, []);

  useEffect(() => {
    let unsub: (() => void) | undefined;
    if (user) {
      unsub = onSnapshot(doc(db, 'users', user.uid), (doc) => {
        if (doc.exists()) {
          const userProfile = doc.data() as AppUser;
          setProfile(userProfile);
          
          const isAdminRoute = pathname.startsWith('/admin');
          if (isAdminRoute && userProfile.role !== 'admin') {
            router.push('/dashboard');
          }
        } else {
          setProfile(null);
        }
        setLoading(false);
      });
    }
    return () => {
      if (unsub) {
        unsub();
      }
    };
  }, [user, pathname, router]);

  return (
    <AuthContext.Provider value={{ user, profile, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

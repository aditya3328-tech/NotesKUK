'use client';
import { useState, useEffect } from 'react';
import { useUser, useFirestore, useAuth as useFirebaseAuthInstance, useMemoFirebase } from '@/firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import { AppUser } from '@/lib/types';
import { usePathname, useRouter } from 'next/navigation';

export const useAuth = () => {
  const { user, isUserLoading: authLoading, userError } = useUser();
  const firestore = useFirestore();
  const auth = useFirebaseAuthInstance();
  const [profile, setProfile] = useState<AppUser | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [combinedLoading, setCombinedLoading] = useState(true);
  const pathname = usePathname();
  const router = useRouter();

  const userDocRef = useMemoFirebase(() => {
      if (!user || !firestore) return null;
      return doc(firestore, 'users', user.uid);
  }, [user, firestore]);

  useEffect(() => {
    if (user && userDocRef) {
      setProfileLoading(true);
      const unsubscribe = onSnapshot(userDocRef, (doc) => {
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
        setProfileLoading(false);
      }, (error) => {
        console.error("Error fetching user profile:", error);
        setProfile(null);
        setProfileLoading(false);
      });
      return () => unsubscribe();
    } else if (!authLoading) {
      // If there's no user and auth is not loading, we are done with profile loading.
      setProfile(null);
      setProfileLoading(false);
    }
  }, [user, userDocRef, authLoading, pathname, router]);

  useEffect(() => {
    setCombinedLoading(authLoading || profileLoading);
  }, [authLoading, profileLoading]);

  return { auth, user, profile, loading: combinedLoading, error: userError };
};

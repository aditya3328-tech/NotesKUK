'use client';
import { useState, useEffect } from 'react';
import { useUser, useAuth as useFirebaseAuthInstance, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { AppUser } from '@/lib/types';
import { doc } from 'firebase/firestore';
import { User } from 'firebase/auth';

export const useAuth = () => {
  const { user, isUserLoading: authLoading, userError } = useUser();
  const auth = useFirebaseAuthInstance();
  const firestore = useFirestore();

  const userDocRef = useMemoFirebase(() => (user ? doc(firestore, 'users', user.uid) : null), [firestore, user]);

  const { data: profileData, isLoading: profileLoading } = useDoc<AppUser>(userDocRef);

  const [combinedLoading, setCombinedLoading] = useState(true);

  useEffect(() => {
    // We are loading if auth is loading OR if a user is present but their profile hasn't loaded yet.
    const loading = authLoading || (!!user && profileLoading);
    setCombinedLoading(loading);
  }, [authLoading, profileLoading, user]);

  // Derive the profile. If we have profileData from Firestore, use it.
  // Otherwise, if we have an auth user but no Firestore profile yet (e.g., during initial load or if the doc doesn't exist),
  // create a temporary fallback profile.
  const profile: AppUser | null = profileData
    ? {
        ...profileData,
        displayName: profileData.username || user?.displayName || 'User', // Ensure displayName has a value
        photoURL: user?.photoURL || null,
      }
    : user
    ? {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName || user.email?.split('@')[0] || 'User',
        photoURL: user.photoURL,
        role: 'student', // Default fallback role
      }
    : null;
  
  return { auth, user, profile, loading: combinedLoading, error: userError };
};

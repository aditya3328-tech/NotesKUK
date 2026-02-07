'use client';
import { useState, useEffect } from 'react';
import { useUser, useAuth as useFirebaseAuthInstance } from '@/firebase';
import { AppUser } from '@/lib/types';

export const useAuth = () => {
  const { user, isUserLoading: authLoading, userError } = useUser();
  const auth = useFirebaseAuthInstance();
  const [profile, setProfile] = useState<AppUser | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [combinedLoading, setCombinedLoading] = useState(true);

  useEffect(() => {
    if (!authLoading) {
      if (user) {
        // Construct a profile from the auth user object, since we are not using Firestore
        const userProfile: AppUser = {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName || user.email?.split('@')[0] || 'User',
          photoURL: user.photoURL,
          role: 'student', // Default role as we are not fetching from Firestore
        };
        setProfile(userProfile);
      } else {
        setProfile(null);
      }
      setProfileLoading(false);
    }
  }, [user, authLoading]);


  useEffect(() => {
    setCombinedLoading(authLoading || profileLoading);
  }, [authLoading, profileLoading]);

  return { auth, user, profile, loading: combinedLoading, error: userError };
};

'use client';
import { useState, useEffect } from 'react';
import { useUser, useAuth as useFirebaseAuthInstance } from '@/firebase';
import { AppUser } from '@/lib/types';
import { onAuthStateChanged, User } from 'firebase/auth';

export const useAuth = () => {
  const { user: initialUser, isUserLoading: authLoading, userError } = useUser();
  const auth = useFirebaseAuthInstance();
  const [profile, setProfile] = useState<AppUser | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [combinedLoading, setCombinedLoading] = useState(true);

  useEffect(() => {
    const updateUserProfile = (user: User | null) => {
       if (user) {
        // Construct a profile from the auth user object
        const userProfile: AppUser = {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName || user.email?.split('@')[0] || 'User',
          photoURL: user.photoURL,
          role: 'student', // Default role
        };
        setProfile(userProfile);
      } else {
        setProfile(null);
      }
      setProfileLoading(false);
    }
    
    updateUserProfile(initialUser);

    const unsubscribe = onAuthStateChanged(auth, (user) => {
        updateUserProfile(user);
    });

    return () => unsubscribe();
  }, [initialUser, auth]);


  useEffect(() => {
    setCombinedLoading(authLoading || profileLoading);
  }, [authLoading, profileLoading]);

  return { auth, user: initialUser, profile, loading: combinedLoading, error: userError };
};

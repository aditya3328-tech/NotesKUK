'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  type User,
} from 'firebase/auth';
import { useFirebase, setDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import type { AppUser } from '@/lib/types';

interface UserAuthFormProps extends React.HTMLAttributes<HTMLDivElement> {
  variant: 'login' | 'signup';
}

const formSchema = z.object({
  email: z.string().email({ message: 'Please enter a valid email.' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters.' }),
});

type FormData = z.infer<typeof formSchema>;

export function UserAuthForm({ className, variant, ...props }: UserAuthFormProps) {
  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  const { toast } = useToast();
  const router = useRouter();
  const { auth, firestore } = useFirebase();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  const handleAuthSuccess = (user: User, isNewUser: boolean = false) => {
    const userProfile: AppUser = {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName || user.email?.split('@')[0] || 'New User',
      photoURL: user.photoURL,
      role: 'student',
    };
    const userDocRef = doc(firestore, 'users', user.uid);
    // Non-blocking write to Firestore
    setDocumentNonBlocking(userDocRef, userProfile, { merge: true });
    
    toast({ title: isNewUser ? 'Account created successfully!' : 'Logged in successfully!' });
    router.push('/dashboard');
  };

  const handleAuthError = (error: any, context: string) => {
    // Don't show a toast for user-cancelled popups
    if (error.code === 'auth/popup-closed-by-user') {
      return;
    }
    toast({
      title: `${context} failed`,
      description: error.message,
      variant: 'destructive',
    });
  };

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    try {
      if (variant === 'signup') {
        const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
        handleAuthSuccess(userCredential.user, true);
      } else {
        const userCredential = await signInWithEmailAndPassword(auth, data.email, data.password);
        handleAuthSuccess(userCredential.user, false);
      }
    } catch (error: any) {
      handleAuthError(error, variant === 'signup' ? 'Sign up' : 'Sign in');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const userCredential = await signInWithPopup(auth, provider);
      const isNewUser = userCredential.user.metadata.creationTime === userCredential.user.metadata.lastSignInTime;
      handleAuthSuccess(userCredential.user, isNewUser);
    } catch (error: any) {
       handleAuthError(error, 'Google Sign-In');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className={cn('grid gap-6', className)} {...props}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              placeholder="name@example.com"
              type="email"
              autoCapitalize="none"
              autoComplete="email"
              autoCorrect="off"
              disabled={isLoading}
              {...register('email')}
            />
            {errors?.email && <p className="px-1 text-xs text-destructive">{errors.email.message}</p>}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              placeholder="••••••••"
              type="password"
              disabled={isLoading}
              {...register('password')}
            />
            {errors?.password && <p className="px-1 text-xs text-destructive">{errors.password.message}</p>}
          </div>
          <Button disabled={isLoading} className="font-semibold">
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {variant === 'signup' ? 'Sign Up' : 'Sign In'}
          </Button>
        </div>
      </form>
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-background px-2 text-muted-foreground">Or continue with</span>
        </div>
      </div>
       <Button variant="outline" type="button" disabled={isLoading} onClick={handleGoogleSignIn}>
        {isLoading ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          // Using Github as a placeholder for Google icon
          <svg className="mr-2 h-4 w-4" role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>Google</title><path d="M12.48 10.92v3.28h7.84c-.24 1.84-.85 3.18-1.73 4.1-1.02 1.02-2.62 1.62-4.55 1.62-3.83 0-6.94-3.1-6.94-6.94s3.1-6.94 6.94-6.94c2.2 0 3.58.88 4.42 1.68l2.52-2.42C18.13 2.2 15.47 1 12.48 1 5.88 1 1 5.88 1 12.48s4.88 11.48 11.48 11.48c6.48 0 11.02-4.56 11.02-11.02 0-.74-.07-1.47-.2-2.18z" fill="currentColor"/></svg>
        )}{' '}
        Google
      </Button>
    </div>
  );
}

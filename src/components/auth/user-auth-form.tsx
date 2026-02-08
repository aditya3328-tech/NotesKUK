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
  updateProfile,
  sendEmailVerification,
  signOut,
} from 'firebase/auth';
import { useFirebase } from '@/firebase';
import { useRouter } from 'next/navigation';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import {
  doc,
  setDoc,
  getDoc,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';

interface UserAuthFormProps extends React.HTMLAttributes<HTMLDivElement> {
  variant: 'login' | 'signup';
}

const loginSchema = z.object({
  email: z.string().email({ message: 'Please enter a valid email.' }),
  password: z.string().min(1, { message: 'Password is required.' }),
});

const signupSchema = z.object({
  username: z
    .string()
    .min(3, { message: 'Username must be at least 3 characters.' }),
  email: z.string().email({ message: 'Please enter a valid email.' }),
  password: z
    .string()
    .min(8, { message: 'Password must be at least 8 characters.' })
    .regex(/[a-z]/, { message: 'Password must contain a lowercase letter.' })
    .regex(/[0-9]/, { message: 'Password must contain a number.' })
    .regex(/[@&#]/, { message: 'Password must contain one of: @, &, #' }),
});

export function UserAuthForm({
  className,
  variant,
  ...props
}: UserAuthFormProps) {
  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  const { toast } = useToast();
  const router = useRouter();
  const { auth, firestore } = useFirebase();

  const currentSchema = variant === 'signup' ? signupSchema : loginSchema;
  type FormData = z.infer<typeof currentSchema>;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(currentSchema),
    defaultValues:
      variant === 'signup'
        ? { username: '', email: '', password: '' }
        : { email: '', password: '' },
  });

  const handleAuthSuccess = () => {
    toast({
      title:
        variant === 'signup'
          ? 'Account created successfully!'
          : 'Logged in successfully!',
    });
    router.push('/dashboard');
  };

  const handleAuthError = (error: any) => {
    let description = 'An unexpected error occurred. Please try again.';

    switch (error.code) {
      case 'auth/invalid-credential':
      case 'auth/user-not-found':
      case 'auth/wrong-password':
        description = 'Email or password is incorrect';
        break;
      case 'auth/email-already-in-use':
        description = 'User already exists. Please sign in';
        break;
      case 'auth/popup-closed-by-user':
      case 'auth/cancelled-popup-request':
        return; // Don't show a toast for user-cancelled actions
      case 'auth/account-exists-with-different-credential':
        description = 'An account with this email already exists using a different sign-in method.';
        break;
      default:
        // Use the more descriptive error message from Firebase if available
        if (error.message) {
            description = error.message.replace('Firebase: ', '').replace(`(${error.code}).`,'');
        }
        break;
    }

    toast({
      title: `${variant === 'signup' ? 'Sign up' : 'Sign in'} failed`,
      description,
      variant: 'destructive',
    });
  };

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    if (variant === 'signup') {
      const signupData = data as z.infer<typeof signupSchema>;
      try {
        const userCredential = await createUserWithEmailAndPassword(
          auth,
          signupData.email,
          signupData.password
        );
        const user = userCredential.user;

        await updateProfile(user, { displayName: signupData.username });
        
        const isHardcodedAdmin = signupData.email === 'adityash3328@gmail.com';
        const userRole = isHardcodedAdmin ? 'admin' : 'student';

        const userDocRef = doc(firestore, 'users', user.uid);
        await setDoc(userDocRef, {
          id: user.uid,
          username: signupData.username,
          email: user.email,
          role: userRole,
          blocked: false,
          signupDate: serverTimestamp(),
          lastLogin: serverTimestamp(),
        });
        
        if (isHardcodedAdmin) {
            const adminRoleRef = doc(firestore, 'roles_admin', user.uid);
            await setDoc(adminRoleRef, { role: 'admin' });
        }

        await sendEmailVerification(user);
        await signOut(auth); // Explicitly sign out the user

        toast({
          title: 'Account Created!',
          description:
            'Please check your email to verify your account before logging in.',
        });
        router.push('/login');
      } catch (error: any) {
        handleAuthError(error);
      } finally {
        setIsLoading(false);
      }
    } else {
      // Login
      const loginData = data as z.infer<typeof loginSchema>;
      try {
        const userCredential = await signInWithEmailAndPassword(
          auth,
          loginData.email,
          loginData.password
        );
        const user = userCredential.user;

        if (!user.emailVerified) {
          await signOut(auth);
          toast({
            title: 'Email Not Verified',
            description: 'Please verify your email before logging in.',
            variant: 'destructive',
          });
          setIsLoading(false);
          return;
        }

        const userDocRef = doc(firestore, 'users', user.uid);
        await updateDoc(userDocRef, {
          lastLogin: serverTimestamp(),
        });

        handleAuthSuccess();
      } catch (error: any) {
        handleAuthError(error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const userDocRef = doc(firestore, 'users', user.uid);
      const userDocSnap = await getDoc(userDocRef);

      if (!userDocSnap.exists()) {
        const isHardcodedAdmin = user.email === 'adityash3328@gmail.com';
        const userRole = isHardcodedAdmin ? 'admin' : 'student';
        // New user via Google
        await setDoc(userDocRef, {
          id: user.uid,
          username: user.displayName || user.email?.split('@')[0] || 'User',
          email: user.email,
          role: userRole,
          blocked: false,
          signupDate: serverTimestamp(),
          lastLogin: serverTimestamp(),
        });
        if (isHardcodedAdmin) {
          const adminRoleRef = doc(firestore, 'roles_admin', user.uid);
          await setDoc(adminRoleRef, { role: 'admin' });
        }
      } else {
        // Existing user
        await updateDoc(userDocRef, {
          lastLogin: serverTimestamp(),
        });
      }

      handleAuthSuccess();
    } catch (error: any) {
      handleAuthError(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={cn('grid gap-6', className)} {...props}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-4">
          {variant === 'signup' && (
            <div className="grid gap-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                placeholder="Your Name"
                type="text"
                autoCapitalize="words"
                autoComplete="username"
                autoCorrect="off"
                disabled={isLoading}
                {...register('username')}
              />
              {errors?.username && (
                <p className="px-1 text-xs text-destructive">
                  {(errors.username as any).message}
                </p>
              )}
            </div>
          )}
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
            {errors?.email && (
              <p className="px-1 text-xs text-destructive">
                {errors.email.message}
              </p>
            )}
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
            {errors?.password && (
              <p className="px-1 text-xs text-destructive">
                {errors.password.message}
              </p>
            )}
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
          <span className="bg-background px-2 text-muted-foreground">
            Or continue with
          </span>
        </div>
      </div>
      <Button
        variant="outline"
        type="button"
        disabled={isLoading}
        onClick={handleGoogleSignIn}
      >
        {isLoading ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <svg
            className="mr-2 h-4 w-4"
            role="img"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <title>Google</title>
            <path
              d="M12.48 10.92v3.28h7.84c-.24 1.84-.85 3.18-1.73 4.1-1.02 1.02-2.62 1.62-4.55 1.62-3.83 0-6.94-3.1-6.94-6.94s3.1-6.94 6.94-6.94c2.2 0 3.58.88 4.42 1.68l2.52-2.42C18.13 2.2 15.47 1 12.48 1 5.88 1 1 5.88 1 12.48s4.88 11.48 11.48 11.48c6.48 0 11.02-4.56 11.02-11.02 0-.74-.07-1.47-.2-2.18z"
              fill="currentColor"
            />
          </svg>
        )}{' '}
        Google
      </Button>
    </div>
  );
}

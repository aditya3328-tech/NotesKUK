import { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { UserAuthForm } from '@/components/auth/user-auth-form';
import { Logo } from '@/components/logo';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export const metadata: Metadata = {
  title: 'Sign Up - StudyLoops',
  description: 'Create an account to get started with StudyLoops.',
};

export default function SignupPage() {
  const loginImage = PlaceHolderImages.find((img) => img.id === 'login-background');
  
  return (
    <div className="container relative min-h-screen flex-col items-center justify-center grid lg:max-w-none lg:grid-cols-2 lg:px-0">
      <div className="relative hidden h-full flex-col bg-muted p-10 text-white lg:flex dark:border-r">
        <div className="absolute inset-0 bg-primary" />
         {loginImage && (
            <Image
                src={loginImage.imageUrl}
                alt={loginImage.description}
                fill
                className="object-cover opacity-20"
                data-ai-hint={loginImage.imageHint}
            />
        )}
        <div className="relative z-20 flex items-center text-lg font-medium">
          <Link href="/">
            <Logo className="text-white" />
          </Link>
        </div>
        <div className="relative z-20 mt-auto">
          <blockquote className="space-y-2">
            <p className="text-lg">
              &ldquo;This platform has transformed my exam preparation. The structured notes and quizzes are a game-changer!&rdquo;
            </p>
            <footer className="text-sm">A KU Student</footer>
          </blockquote>
        </div>
      </div>
      <div className="lg:p-8">
        <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]">
          <div className="flex flex-col space-y-2 text-center">
            <h1 className="text-2xl font-semibold font-headline tracking-tight">
              Create an account
            </h1>
            <p className="text-sm text-muted-foreground">
              Enter your details below to create your account. A verification link will be sent to your email.
            </p>
          </div>
          <UserAuthForm variant="signup" />
          <p className="px-8 text-center text-sm text-muted-foreground">
            By clicking continue, you agree to our{' '}
            <Link
              href="/terms"
              className="underline underline-offset-4 hover:text-primary"
            >
              Terms of Service
            </Link>{' '}
            and{' '}
            <Link
              href="/privacy"
              className="underline underline-offset-4 hover:text-primary"
            >
              Privacy Policy
            </Link>
            .
          </p>
           <p className="px-8 text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link
              href="/login"
              className="underline underline-offset-4 hover:text-primary"
            >
              Login
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}

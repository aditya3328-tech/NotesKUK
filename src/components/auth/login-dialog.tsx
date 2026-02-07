'use client';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useRouter } from 'next/navigation';
import { Button } from '../ui/button';
import { LockKeyhole } from 'lucide-react';

interface LoginDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function LoginDialog({ open, onOpenChange }: LoginDialogProps) {
  const router = useRouter();

  const handleAction = (path: string) => {
    onOpenChange(false);
    router.push(path);
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="text-center p-6 sm:p-8 max-w-[90vw] sm:max-w-md">
        <AlertDialogHeader className="flex flex-col items-center gap-4">
            <div className="rounded-full bg-primary/10 p-3 sm:p-4 text-primary">
                <LockKeyhole className="h-8 w-8 sm:h-10 sm:w-10" />
            </div>
            <AlertDialogTitle className="text-xl sm:text-2xl font-headline">Unlock Full Access</AlertDialogTitle>
            <AlertDialogDescription className="text-sm sm:text-base">
                To continue, please log in or create an account. Join our community and unlock all features!
            </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex-col gap-3 w-full !justify-center pt-4">
          <Button onClick={() => handleAction('/login')} size="lg" className="w-full font-semibold">
              Login to Your Account
          </Button>
          <Button onClick={() => handleAction('/signup')} size="lg" variant="outline" className="w-full font-semibold">
              Create a New Account
          </Button>
           <Button variant="ghost" onClick={() => onOpenChange(false)} className="mt-2 text-sm">Maybe Later</Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

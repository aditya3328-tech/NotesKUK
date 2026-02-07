'use client';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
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
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="text-center p-6 sm:p-8 max-w-[90vw] sm:max-w-sm rounded-lg">
        <DialogHeader className="flex flex-col items-center gap-4">
            <div className="rounded-full bg-primary/10 p-3 sm:p-4 text-primary">
                <LockKeyhole className="h-8 w-8 sm:h-10 sm:w-10" />
            </div>
            <DialogTitle className="text-xl sm:text-2xl font-headline">Unlock Full Access</DialogTitle>
            <DialogDescription className="text-sm sm:text-base text-muted-foreground">
                To continue, please log in or create an account. Join our community and unlock all features!
            </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col sm:flex-row gap-3 w-full justify-center pt-4">
          <Button onClick={() => handleAction('/login')} size="lg" className="w-full font-semibold">
              Login
          </Button>
          <Button onClick={() => handleAction('/signup')} size="lg" variant="outline" className="w-full font-semibold">
              Sign Up
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

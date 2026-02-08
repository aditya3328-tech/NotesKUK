'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { PageHeader } from '@/components/page-header';
import { User, Palette } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { useTheme } from 'next-themes';
import { useToast } from '@/hooks/use-toast';
import { updateProfile } from 'firebase/auth';
import { useFirebase } from '@/firebase';
import { doc, updateDoc } from 'firebase/firestore';

export default function SettingsPage() {
  const { user, profile, loading } = useAuth();
  const { firestore } = useFirebase();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();

  const [displayName, setDisplayName] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
    if (profile?.displayName) {
      setDisplayName(profile.displayName);
    }
  }, [user, profile, loading, router]);

  const handleNameChange = async () => {
    if (!user || !firestore) return;

    if (displayName.trim() === profile?.displayName) return;

    setIsSaving(true);
    try {
      // Update Firebase Auth profile
      await updateProfile(user, { displayName: displayName.trim() });
      
      // Update Firestore document
      const userDocRef = doc(firestore, 'users', user.uid);
      await updateDoc(userDocRef, { username: displayName.trim() });

      toast({
        title: 'Success',
        description: 'Your name has been updated.',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update your name. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (loading || !user || !profile) {
    return (
      <>
        <PageHeader title="Settings" description="Manage your account settings." />
        <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
           <Skeleton className="h-96 w-full" />
        </div>
      </>
    );
  }

  const userInitial = profile?.displayName?.charAt(0).toUpperCase() || profile?.email?.charAt(0).toUpperCase() || '?';

  return (
    <>
      <PageHeader
        title="Settings"
        description="Manage your account and theme preferences."
      />
      <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-3xl space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><User className="h-5 w-5" /> Profile Settings</CardTitle>
              <CardDescription>Update your personal information.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-6">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={profile.photoURL || ''} alt={profile.displayName || ''} />
                  <AvatarFallback className="text-3xl bg-primary text-primary-foreground">{userInitial}</AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-2">
                    <p className="text-sm text-muted-foreground">Profile Image</p>
                    <p className="text-sm">Profile images are managed via your Google account and cannot be changed here.</p>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="displayName">Display Name</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="displayName"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="max-w-sm"
                  />
                  <Button onClick={handleNameChange} disabled={isSaving || displayName === profile.displayName}>
                    {isSaving ? 'Saving...' : 'Save'}
                  </Button>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input id="email" value={profile.email || ''} readOnly disabled className="max-w-sm" />
                 <p className="text-sm text-muted-foreground">Your email address cannot be changed.</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Palette className="h-5 w-5" /> Theme Settings</CardTitle>
              <CardDescription>Customize the look and feel of the application.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="theme-switch">Dark Mode</Label>
                  <p className="text-sm text-muted-foreground">Toggle between light and dark themes.</p>
                </div>
                <Switch
                  id="theme-switch"
                  checked={theme === 'dark'}
                  onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}

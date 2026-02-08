'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { PageHeader } from '@/components/page-header';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function AdminPage() {
    const { user, loading, profile } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (loading) return; // Wait until loading is complete

        if (!user) {
            router.push('/login');
            return;
        }
        
        // If user is not an admin, wait 2 seconds then redirect.
        // This gives them time to see the "Access Denied" message.
        if (profile?.role !== 'admin') {
            const timer = setTimeout(() => {
                router.push('/dashboard');
            }, 2000);
            return () => clearTimeout(timer);
        }
    }, [user, profile, loading, router]);

    // Case 1: Still loading authentication state
    if (loading) {
        return (
          <>
            <PageHeader title="Admin Panel" description="Verifying permissions..." />
            <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
               <Skeleton className="h-64 w-full" />
            </div>
          </>
        );
    }

    // Case 2: Loading finished, user is logged in, but is NOT an admin
    if (user && profile?.role !== 'admin') {
        return (
            <>
                <PageHeader title="Access Denied" description="You do not have permission to view this page." />
                <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
                    <Card className="max-w-md mx-auto text-center border-destructive">
                        <CardHeader>
                            <CardTitle className="flex items-center justify-center gap-2 text-destructive">
                                <ShieldAlert className="h-8 w-8" />
                                <span>Admin Access Required</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-muted-foreground">
                                This area is restricted to administrators. You will be redirected to your dashboard shortly.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            </>
        );
    }

    // Case 3: Loading finished, user is an admin
    if (user && profile?.role === 'admin') {
      return (
        <>
          <PageHeader
            title="Admin Panel"
            description="Manage users, content, and settings."
          />
          <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
            <div className="text-center">
                <ShieldCheck className="mx-auto h-12 w-12 text-muted-foreground" />
                <h2 className="mt-4 text-xl font-semibold">Admin Dashboard</h2>
                <p className="mt-2 text-muted-foreground">Welcome, Admin! Here you can manage the platform.</p>
            </div>
          </div>
        </>
      );
    }

    // Fallback case (shouldn't be reached if logic is correct, e.g. user is null and not loading)
    // This is handled by the useEffect redirect, but as a fallback render, we can show a skeleton.
    return (
        <>
            <PageHeader title="Admin Panel" description="Verifying permissions..." />
            <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
               <Skeleton className="h-64 w-full" />
            </div>
        </>
    );
}

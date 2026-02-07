'use client';
import { PageHeader } from '@/components/page-header';
import { Shield } from 'lucide-react';

export default function AdminPage() {
  return (
    <>
      <PageHeader
        title="Admin Panel"
        description="Manage users, content, and settings."
      />
      <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
        <div className="text-center">
            <Shield className="mx-auto h-12 w-12 text-muted-foreground" />
            <h2 className="mt-4 text-xl font-semibold">Admin Dashboard</h2>
            <p className="mt-2 text-muted-foreground">Welcome, Admin! Here you can manage the platform.</p>
        </div>
      </div>
    </>
  );
}

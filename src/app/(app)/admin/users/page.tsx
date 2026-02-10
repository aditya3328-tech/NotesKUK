'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, doc, updateDoc, writeBatch, Firestore } from 'firebase/firestore';
import { AppUser } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { Shield, User as UserIcon } from 'lucide-react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

function UserActions({ user, firestore }: { user: AppUser, firestore: Firestore }) {
  const { toast } = useToast();

  const handleRoleChange = async (newRole: 'admin' | 'student') => {
    if (user.role === newRole || !firestore) return;

    const batch = writeBatch(firestore);
    const userDocRef = doc(firestore, 'users', user.uid);
    batch.update(userDocRef, { role: newRole });

    const adminRoleRef = doc(firestore, 'roles_admin', user.uid);
    if (newRole === 'admin') {
      batch.set(adminRoleRef, { role: 'admin' });
    } else {
      batch.delete(adminRoleRef);
    }
    
    batch.commit().then(() => {
      toast({ title: 'Success', description: `${user.displayName}'s role updated to ${newRole}.` });
    }).catch(() => {
        const permissionError = new FirestorePermissionError({
            path: `users/${user.uid} (batch operation)`,
            operation: 'write',
            requestResourceData: { role: newRole },
        });
        errorEmitter.emit('permission-error', permissionError);
    });
  };

  const handleBlockToggle = async (isBlocked: boolean) => {
    if (!firestore) return;
    const userDocRef = doc(firestore, 'users', user.uid);
    updateDoc(userDocRef, { blocked: isBlocked })
      .then(() => {
        toast({ title: 'Success', description: `User ${isBlocked ? 'blocked' : 'unblocked'}.` });
      })
      .catch(() => {
        const permissionError = new FirestorePermissionError({
            path: userDocRef.path,
            operation: 'update',
            requestResourceData: { blocked: isBlocked },
        });
        errorEmitter.emit('permission-error', permissionError);
      });
  };

  return (
    <div className="flex items-center gap-4">
      <Select defaultValue={user.role} onValueChange={(value: 'admin' | 'student') => handleRoleChange(value)}>
        <SelectTrigger className="w-[120px]">
          <SelectValue placeholder="Set role" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="student">Student</SelectItem>
          <SelectItem value="admin">Admin</SelectItem>
        </SelectContent>
      </Select>
      <div className="flex flex-col items-center gap-1">
        <Switch
            checked={!!user.blocked}
            onCheckedChange={handleBlockToggle}
            aria-label="Block user"
        />
        <span className="text-xs text-muted-foreground">Blocked</span>
      </div>
    </div>
  );
}

export default function UsersPage() {
  const firestore = useFirestore();

  const usersQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'users'), orderBy('signupDate', 'desc')) : null),
    [firestore]
  );
  const { data: users, isLoading } = useCollection<AppUser>(usersQuery);

  const formatDate = (timestamp: any) => {
    if (timestamp && timestamp.toDate) {
      return format(timestamp.toDate(), 'PPP');
    }
    return 'N/A';
  };

  return (
    <>
      <PageHeader
        title="Manage Users"
        description="View and manage user roles and permissions."
      />
      <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
        <Card>
          <CardHeader>
            <CardTitle>All Users</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Joined On</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users?.map(user => (
                    <TableRow key={user.uid}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar>
                            <AvatarImage src={user.photoURL || undefined} alt={user.displayName || 'user'} />
                            <AvatarFallback>{user.displayName?.charAt(0) ?? user.email?.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{user.displayName}</p>
                            <p className="text-sm text-muted-foreground">{user.email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={user.role === 'admin' ? 'default' : 'secondary'} className="capitalize">
                            {user.role === 'admin' ? <Shield className="h-3 w-3 mr-1" /> : <UserIcon className="h-3 w-3 mr-1" />}
                            {user.role}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={user.blocked ? 'destructive' : 'secondary'}>
                          {user.blocked ? 'Blocked' : 'Active'}
                        </Badge>
                      </TableCell>
                      <TableCell>{formatDate(user.signupDate)}</TableCell>
                      <TableCell className="text-right">
                        <UserActions user={user} firestore={firestore} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
            {!isLoading && users?.length === 0 && (
                <div className="text-center py-16">
                    <h2 className="text-xl font-semibold">No Users Found</h2>
                    <p className="mt-2 text-muted-foreground">User data will appear here as they sign up.</p>
                </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}

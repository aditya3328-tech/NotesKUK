import { PageHeader } from '@/components/page-header';
import { Card, CardContent } from '@/components/ui/card';

export default function UsersPage() {
  return (
    <>
      <PageHeader
        title="Manage Users"
        description="View and manage user roles and permissions."
      />
      <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
        <Card>
          <CardContent className="pt-6">
            <p className="text-muted-foreground">
              User management functionality is coming soon.
            </p>
          </CardContent>
        </Card>
      </div>
    </>
  );
}

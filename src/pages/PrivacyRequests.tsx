import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MessageSquare, Plus, Lock } from 'lucide-react';

export default function PrivacyRequests() {
  return (
    <AppLayout>
      <PageHeader
        title="Privacy Requests"
        description="Manage data subject access requests (DSAR)"
        actions={
          <Button size="sm" disabled>
            <Plus className="mr-1.5 h-4 w-4" /> New Request
          </Button>
        }
      />

      <Card>
        <CardContent className="flex flex-col items-center justify-center py-16">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 mb-4">
            <MessageSquare className="h-7 w-7 text-primary" />
          </div>
          <h3 className="text-lg font-medium mb-1">No privacy requests</h3>
          <p className="text-sm text-muted-foreground text-center max-w-sm mb-4">
            Privacy request intake and case management will be available in Phase 3.
          </p>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Lock className="h-3.5 w-3.5" />
            Coming in Phase 3
          </div>
        </CardContent>
      </Card>
    </AppLayout>
  );
}

import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Cookie, Lock } from 'lucide-react';

export default function ConsentCenter() {
  return (
    <AppLayout>
      <PageHeader
        title="Consent Center"
        description="Configure cookie consent banners and privacy preferences"
      />

      <Card>
        <CardContent className="flex flex-col items-center justify-center py-16">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 mb-4">
            <Cookie className="h-7 w-7 text-primary" />
          </div>
          <h3 className="text-lg font-medium mb-1">Consent Banner Builder</h3>
          <p className="text-sm text-muted-foreground text-center max-w-sm mb-4">
            Configure consent categories, appearance, and region presets for your cookie banner.
          </p>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Lock className="h-3.5 w-3.5" />
            Coming in Phase 4
          </div>
        </CardContent>
      </Card>
    </AppLayout>
  );
}

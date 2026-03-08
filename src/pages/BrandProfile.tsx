import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Palette, Lock } from 'lucide-react';

export default function BrandProfile() {
  return (
    <AppLayout>
      <PageHeader
        title="Brand Profile"
        description="Review and approve the extracted brand identity for your store"
      />

      <Card>
        <CardContent className="flex flex-col items-center justify-center py-16">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 mb-4">
            <Palette className="h-7 w-7 text-primary" />
          </div>
          <h3 className="text-lg font-medium mb-1">No brand profile yet</h3>
          <p className="text-sm text-muted-foreground text-center max-w-sm">
            Run a website scan first. We'll extract your brand colors, typography, tone, and design tokens automatically.
          </p>
        </CardContent>
      </Card>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {['Colors & Palette', 'Typography & Fonts', 'Tone & Voice'].map(title => (
          <Card key={title} className="opacity-50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Lock className="h-3.5 w-3.5" /> {title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">Awaiting scan data</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </AppLayout>
  );
}

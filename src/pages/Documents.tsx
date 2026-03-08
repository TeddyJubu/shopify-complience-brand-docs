import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, Plus, Lock } from 'lucide-react';

const docTypes = [
  { label: 'Privacy Policy', description: 'Explain how you collect, use, and share data' },
  { label: 'Terms of Service', description: 'Define the rules for using your store' },
  { label: 'Refund Policy', description: 'Outline your return and refund conditions' },
  { label: 'Shipping Policy', description: 'Describe your shipping methods and timelines' },
  { label: 'Cookie Policy', description: 'Detail your cookie usage and consent practices' },
];

export default function Documents() {
  return (
    <AppLayout>
      <PageHeader
        title="Legal Documents"
        description="Generate, edit, and publish branded legal pages"
      />

      <div className="space-y-3">
        {docTypes.map(doc => (
          <Card key={doc.label}>
            <CardContent className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                  <FileText className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium">{doc.label}</p>
                  <p className="text-xs text-muted-foreground">{doc.description}</p>
                </div>
              </div>
              <Button variant="outline" size="sm" disabled>
                <Plus className="mr-1.5 h-3.5 w-3.5" /> Generate
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <p className="mt-4 text-xs text-muted-foreground text-center">
        Document generation will be available after brand profile approval. Phase 2 feature.
      </p>
    </AppLayout>
  );
}

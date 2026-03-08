import { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  FileText, Plus, ChevronRight, CheckCircle2, XCircle, AlertTriangle,
  ArrowLeft, AlertCircle, Info, BookOpen
} from 'lucide-react';
import { getDemoDocumentBlueprint } from '@/lib/demo-data';
import { toast } from 'sonner';

const docTypes = [
  { key: 'privacy_policy', label: 'Privacy Policy', description: 'Explain how you collect, use, and share data' },
  { key: 'terms_of_service', label: 'Terms of Service', description: 'Define the rules for using your store' },
  { key: 'refund_policy', label: 'Refund Policy', description: 'Outline your return and refund conditions' },
  { key: 'shipping_policy', label: 'Shipping Policy', description: 'Describe your shipping methods and timelines' },
  { key: 'cookie_policy', label: 'Cookie Policy', description: 'Detail your cookie usage and consent practices' },
];

const statusConfig = {
  present: { icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-500/10', label: 'Present' },
  generated: { icon: CheckCircle2, color: 'text-blue-500', bg: 'bg-blue-500/10', label: 'Generated' },
  weak: { icon: AlertTriangle, color: 'text-yellow-500', bg: 'bg-yellow-500/10', label: 'Weak' },
  missing: { icon: XCircle, color: 'text-red-500', bg: 'bg-red-500/10', label: 'Missing' },
};

const sectionStatusConfig = {
  complete: { color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
  partial: { color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
  missing: { color: 'text-red-500', bg: 'bg-red-500/10' },
};

export default function Documents() {
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const blueprint = selectedType ? getDemoDocumentBlueprint(selectedType) : null;

  const getDocCoverage = (type: string) => {
    const bp = getDemoDocumentBlueprint(type);
    const total = bp.sections.reduce((acc, s) => acc + s.clauses.length, 0);
    const covered = bp.sections.reduce((acc, s) => acc + s.clauses.filter(c => c.status === 'present' || c.status === 'generated').length, 0);
    return total > 0 ? Math.round((covered / total) * 100) : 0;
  };

  // ── Blueprint Detail View ───────────────────────────
  if (blueprint && selectedType) {
    const totalClauses = blueprint.sections.reduce((acc, s) => acc + s.clauses.length, 0);
    const coveredClauses = blueprint.sections.reduce((acc, s) => acc + s.clauses.filter(c => c.status === 'present' || c.status === 'generated').length, 0);
    const answeredInputs = blueprint.required_inputs.filter(i => i.answered).length;

    return (
      <AppLayout>
        <PageHeader
          title={docTypes.find(d => d.key === selectedType)?.label ?? 'Document'}
          description={`Blueprint · ${blueprint.jurisdiction_pack.toUpperCase()} jurisdiction pack`}
          actions={
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setSelectedType(null)}>
                <ArrowLeft className="mr-1.5 h-3.5 w-3.5" /> Back
              </Button>
              <Button size="sm" disabled={answeredInputs < blueprint.required_inputs.length}>
                <FileText className="mr-1.5 h-3.5 w-3.5" /> Generate Document
              </Button>
            </div>
          }
        />

        {/* Summary */}
        <div className="grid gap-4 md:grid-cols-3 mb-6">
          <Card>
            <CardContent className="p-5 text-center">
              <p className="text-3xl font-bold">{Math.round((coveredClauses / totalClauses) * 100)}%</p>
              <p className="text-xs text-muted-foreground mt-1">Clause Coverage</p>
              <Progress value={(coveredClauses / totalClauses) * 100} className="h-1.5 mt-2" />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5 text-center">
              <p className="text-3xl font-bold">{answeredInputs}/{blueprint.required_inputs.length}</p>
              <p className="text-xs text-muted-foreground mt-1">Questions Answered</p>
              <Progress value={(answeredInputs / blueprint.required_inputs.length) * 100} className="h-1.5 mt-2" />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5 text-center">
              <p className="text-3xl font-bold">{blueprint.warnings.length}</p>
              <p className="text-xs text-muted-foreground mt-1">Warnings</p>
            </CardContent>
          </Card>
        </div>

        {/* Warnings */}
        {blueprint.warnings.length > 0 && (
          <Card className="mb-6 border-yellow-500/20">
            <CardContent className="p-4 space-y-2">
              {blueprint.warnings.map((warning, i) => (
                <div key={i} className="flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-yellow-500 shrink-0 mt-0.5" />
                  <p className="text-sm text-muted-foreground">{warning}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        <Tabs defaultValue="sections" className="space-y-4">
          <TabsList>
            <TabsTrigger value="sections" className="gap-1.5"><BookOpen className="h-3.5 w-3.5" /> Sections & Clauses</TabsTrigger>
            <TabsTrigger value="questions" className="gap-1.5"><Info className="h-3.5 w-3.5" /> Required Inputs ({blueprint.required_inputs.filter(i => !i.answered).length})</TabsTrigger>
          </TabsList>

          <TabsContent value="sections" className="space-y-4">
            {blueprint.sections.map(section => {
              const sCfg = sectionStatusConfig[section.status];
              return (
                <Card key={section.title}>
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">{section.title}</CardTitle>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium capitalize ${sCfg.bg} ${sCfg.color}`}>
                        {section.status}
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {section.clauses.map(clause => {
                      const cCfg = statusConfig[clause.status];
                      const CIcon = cCfg.icon;
                      return (
                        <div key={clause.clause_key} className="flex items-start gap-3 rounded-lg border p-3">
                          <CIcon className={`h-4 w-4 shrink-0 mt-0.5 ${cCfg.color}`} />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-medium">{clause.title}</p>
                              <span className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${cCfg.bg} ${cCfg.color}`}>{cCfg.label}</span>
                              {clause.is_required && <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">Required</span>}
                            </div>
                            {clause.text && (
                              <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{clause.text}</p>
                            )}
                            <p className="text-[10px] text-muted-foreground/60 mt-1 capitalize">Source: {clause.provenance.replace(/_/g, ' ')}</p>
                          </div>
                        </div>
                      );
                    })}
                  </CardContent>
                </Card>
              );
            })}
          </TabsContent>

          <TabsContent value="questions" className="space-y-3">
            {blueprint.required_inputs.map(input => (
              <Card key={input.key}>
                <CardContent className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-3">
                    {input.answered ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                    ) : (
                      <div className="h-5 w-5 rounded-full border-2 border-muted-foreground/30" />
                    )}
                    <div>
                      <p className="text-sm font-medium">{input.label}</p>
                      <p className="text-xs text-muted-foreground capitalize">Type: {input.type}</p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" disabled={input.answered}>
                    {input.answered ? 'Answered' : 'Answer'}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </TabsContent>
        </Tabs>
      </AppLayout>
    );
  }

  // ── Document Types List View ────────────────────────
  return (
    <AppLayout>
      <PageHeader
        title="Legal Documents"
        description="Generate, edit, and publish branded legal pages"
      />

      <div className="space-y-3">
        {docTypes.map(doc => {
          const coverage = getDocCoverage(doc.key);
          const bp = getDemoDocumentBlueprint(doc.key);
          const hasData = doc.key === 'privacy_policy' || doc.key === 'terms_of_service';
          return (
            <Card
              key={doc.key}
              className={`transition-colors ${hasData ? 'cursor-pointer hover:border-primary/30' : 'opacity-60'}`}
              onClick={() => hasData && setSelectedType(doc.key)}
            >
              <CardContent className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 shrink-0">
                    <FileText className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{doc.label}</p>
                    <p className="text-xs text-muted-foreground">{doc.description}</p>
                  </div>
                </div>
                {hasData ? (
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <p className="text-sm font-bold">{coverage}%</p>
                      <p className="text-[10px] text-muted-foreground">Coverage</p>
                    </div>
                    <Progress value={coverage} className="h-1.5 w-16" />
                    {bp.warnings.length > 0 && (
                      <span className="flex items-center gap-1 rounded-full bg-yellow-500/10 text-yellow-500 px-2 py-0.5 text-[10px]">
                        <AlertTriangle className="h-2.5 w-2.5" /> {bp.warnings.length}
                      </span>
                    )}
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                ) : (
                  <Button variant="outline" size="sm" disabled>
                    <Plus className="mr-1.5 h-3.5 w-3.5" /> Generate
                  </Button>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </AppLayout>
  );
}

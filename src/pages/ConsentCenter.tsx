import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import {
  Cookie, Code, AlertCircle, AlertTriangle, CheckCircle2, Info,
  XCircle, Shield
} from 'lucide-react';
import { getDemoConsentFindings } from '@/lib/demo-data';
import type { FindingSeverity } from '@/lib/api-contracts';

const alignmentConfig = {
  aligned: { label: 'Aligned', color: 'text-emerald-500', bg: 'bg-emerald-500/10', icon: CheckCircle2 },
  misconfigured: { label: 'Misconfigured', color: 'text-orange-500', bg: 'bg-orange-500/10', icon: AlertTriangle },
  missing: { label: 'Missing', color: 'text-red-500', bg: 'bg-red-500/10', icon: XCircle },
  unknown: { label: 'Unknown', color: 'text-muted-foreground', bg: 'bg-muted', icon: Info },
};

const priorityConfig: Record<FindingSeverity, { icon: typeof AlertCircle; color: string; bg: string }> = {
  critical: { icon: AlertCircle, color: 'text-red-500', bg: 'bg-red-500/10' },
  high: { icon: AlertTriangle, color: 'text-orange-500', bg: 'bg-orange-500/10' },
  medium: { icon: AlertTriangle, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
  low: { icon: Info, color: 'text-blue-500', bg: 'bg-blue-500/10' },
  info: { icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
};

const categoryColors: Record<string, string> = {
  analytics: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  advertising: 'bg-red-500/10 text-red-500 border-red-500/20',
  marketing: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
  functional: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  social: 'bg-pink-500/10 text-pink-500 border-pink-500/20',
  unknown: 'bg-muted text-muted-foreground border-muted',
};

export default function ConsentCenter() {
  const consent = getDemoConsentFindings();
  const aCfg = alignmentConfig[consent.alignment];
  const AIcon = aCfg.icon;

  const categoryBreakdown = consent.scripts.reduce<Record<string, number>>((acc, s) => {
    acc[s.category] = (acc[s.category] || 0) + 1;
    return acc;
  }, {});

  const consentRequiredCount = consent.scripts.filter(s => s.consent_required).length;

  return (
    <AppLayout>
      <PageHeader
        title="Consent Center"
        description="Cookie consent analysis and script detection"
      />

      {/* Banner Status */}
      <div className="grid gap-4 md:grid-cols-3 mb-6">
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${aCfg.bg}`}>
              <AIcon className={`h-6 w-6 ${aCfg.color}`} />
            </div>
            <div>
              <p className={`text-lg font-bold ${aCfg.color}`}>{aCfg.label}</p>
              <p className="text-xs text-muted-foreground">Banner Alignment</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-2">
              <Cookie className="h-4 w-4 text-primary" />
              <p className="text-sm font-medium">Banner Detected</p>
            </div>
            <p className="text-lg font-bold">{consent.banner_detected ? 'Yes' : 'No'}</p>
            {consent.banner_provider && (
              <p className="text-xs text-muted-foreground">{consent.banner_provider}</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-2">
              <Code className="h-4 w-4 text-primary" />
              <p className="text-sm font-medium">Scripts Detected</p>
            </div>
            <p className="text-lg font-bold">{consent.scripts.length}</p>
            <p className="text-xs text-muted-foreground">{consentRequiredCount} require consent</p>
          </CardContent>
        </Card>
      </div>

      {/* Category Alignment */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-base">Category Alignment</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2">
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Detected on site</p>
              <div className="flex flex-wrap gap-2">
                {consent.detected_categories.map(cat => (
                  <span key={cat} className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium capitalize ${categoryColors[cat] ?? categoryColors.unknown}`}>
                    {cat}
                    {consent.uncovered_categories.includes(cat) && <XCircle className="ml-1.5 h-3 w-3" />}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Configured in banner</p>
              <div className="flex flex-wrap gap-2">
                {consent.configured_categories.map(cat => (
                  <span key={cat} className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium capitalize ${categoryColors[cat] ?? categoryColors.unknown}`}>
                    <CheckCircle2 className="mr-1.5 h-3 w-3" /> {cat}
                  </span>
                ))}
                {consent.uncovered_categories.length > 0 && (
                  <span className="inline-flex items-center rounded-full border border-red-500/20 bg-red-500/10 text-red-500 px-3 py-1 text-xs font-medium">
                    <XCircle className="mr-1.5 h-3 w-3" /> {consent.uncovered_categories.length} uncovered
                  </span>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Scripts Table */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-base">Detected Scripts ({consent.scripts.length})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {consent.scripts.map(script => (
            <div key={script.id} className="flex items-center gap-3 rounded-lg border p-3 hover:bg-muted/30 transition-colors">
              <Code className="h-4 w-4 text-muted-foreground shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">{script.script_name}</p>
                {script.vendor && <p className="text-xs text-muted-foreground">{script.vendor}</p>}
              </div>
              <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium capitalize ${categoryColors[script.category] ?? categoryColors.unknown}`}>
                {script.category}
              </span>
              <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[10px]">{script.pages_found} pages</span>
              {script.consent_required ? (
                <span className="shrink-0 flex items-center gap-1 rounded-full bg-orange-500/10 text-orange-500 px-2 py-0.5 text-[10px] font-medium">
                  <Shield className="h-2.5 w-2.5" /> Consent Required
                </span>
              ) : (
                <span className="shrink-0 flex items-center gap-1 rounded-full bg-emerald-500/10 text-emerald-500 px-2 py-0.5 text-[10px] font-medium">
                  <CheckCircle2 className="h-2.5 w-2.5" /> OK
                </span>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recommendations</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {consent.recommendations.map((rec, i) => {
            const pCfg = priorityConfig[rec.priority];
            const PIcon = pCfg.icon;
            return (
              <div key={i} className="flex items-start gap-3 rounded-lg border p-3">
                <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${pCfg.bg}`}>
                  <PIcon className={`h-4 w-4 ${pCfg.color}`} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium">{rec.title}</p>
                    <span className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase ${pCfg.bg} ${pCfg.color}`}>
                      {rec.priority}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{rec.description}</p>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </AppLayout>
  );
}

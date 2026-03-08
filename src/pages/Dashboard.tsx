import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspace } from '@/hooks/useWorkspace';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import StatusBadge from '@/components/StatusBadge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useNavigate } from 'react-router-dom';
import {
  Store, Globe, FileText, MessageSquare, Shield, ArrowRight,
  CheckCircle2, AlertCircle, Clock, AlertTriangle, Info, TrendingUp
} from 'lucide-react';
import { getDemoComplianceSummary, getDemoRiskScore, getDemoComplianceFindings } from '@/lib/demo-data';
import type { FindingSeverity } from '@/lib/api-contracts';

interface DashboardData {
  storeCount: number;
  scanCount: number;
  completedScans: number;
  brandApproved: boolean;
}

const severityConfig: Record<FindingSeverity, { icon: typeof AlertCircle; color: string; bg: string }> = {
  critical: { icon: AlertCircle, color: 'text-red-500', bg: 'bg-red-500/10' },
  high: { icon: AlertTriangle, color: 'text-orange-500', bg: 'bg-orange-500/10' },
  medium: { icon: AlertTriangle, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
  low: { icon: Info, color: 'text-blue-500', bg: 'bg-blue-500/10' },
  info: { icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
};

function ScoreGauge({ score, label }: { score: number; label: string }) {
  const circumference = 2 * Math.PI * 40;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 80 ? '#22c55e' : score >= 60 ? '#eab308' : score >= 40 ? '#f97316' : '#ef4444';

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative h-24 w-24">
        <svg className="h-24 w-24 -rotate-90" viewBox="0 0 96 96">
          <circle cx="48" cy="48" r="40" fill="none" stroke="currentColor" strokeWidth="6" className="text-muted/30" />
          <circle cx="48" cy="48" r="40" fill="none" stroke={color} strokeWidth="6" strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" className="transition-all duration-1000 ease-out" />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-2xl font-bold">{score}</span>
        </div>
      </div>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  );
}

export default function Dashboard() {
  const { currentWorkspace } = useWorkspace();
  const [data, setData] = useState<DashboardData>({ storeCount: 0, scanCount: 0, completedScans: 0, brandApproved: false });
  const navigate = useNavigate();

  const complianceSummary = getDemoComplianceSummary();
  const riskScore = getDemoRiskScore();
  const findings = getDemoComplianceFindings();

  useEffect(() => {
    if (!currentWorkspace) return;
    loadDashboard();
  }, [currentWorkspace]);

  async function loadDashboard() {
    if (!currentWorkspace) return;

    const [storesRes, scansRes, brandRes] = await Promise.all([
      supabase.from('stores').select('id', { count: 'exact' }).eq('workspace_id', currentWorkspace.id),
      supabase.from('website_scans').select('id, status, store_id').in(
        'store_id',
        (await supabase.from('stores').select('id').eq('workspace_id', currentWorkspace.id)).data?.map((s: any) => s.id) ?? []
      ),
      supabase.from('brand_profiles').select('is_approved, store_id').in(
        'store_id',
        (await supabase.from('stores').select('id').eq('workspace_id', currentWorkspace.id)).data?.map((s: any) => s.id) ?? []
      ),
    ]);

    setData({
      storeCount: storesRes.count ?? 0,
      scanCount: scansRes.data?.length ?? 0,
      completedScans: scansRes.data?.filter((s: any) => s.status === 'completed').length ?? 0,
      brandApproved: brandRes.data?.some((b: any) => b.is_approved) ?? false,
    });
  }

  const checklist = [
    { label: 'Connect a store', done: data.storeCount > 0, href: '/stores' },
    { label: 'Run a website scan', done: data.scanCount > 0, href: '/scans' },
    { label: 'Approve brand profile', done: data.brandApproved, href: '/brand' },
    { label: 'Generate first policy', done: false, href: '/documents' },
    { label: 'Configure consent banner', done: false, href: '/consent' },
  ];

  const completedSteps = checklist.filter(c => c.done).length;
  const topFindings = findings.filter(f => !f.is_resolved).slice(0, 4);

  return (
    <AppLayout>
      <PageHeader title="Dashboard" description="Welcome to your compliance workspace" />

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-4 mb-6">
        {[
          { label: 'Stores', value: data.storeCount, icon: Store, href: '/stores' },
          { label: 'Scans Run', value: data.scanCount, icon: Globe, href: '/scans' },
          { label: 'Documents', value: 0, icon: FileText, href: '/documents' },
          { label: 'Open Requests', value: 2, icon: MessageSquare, href: '/requests' },
        ].map(({ label, value, icon: Icon, href }) => (
          <Card key={label} className="cursor-pointer transition-colors hover:border-primary/30" onClick={() => navigate(href)}>
            <CardContent className="flex items-center gap-4 p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Icon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-semibold">{value}</p>
                <p className="text-xs text-muted-foreground">{label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3 mb-6">
        {/* Compliance Score */}
        <Card className="lg:col-span-1">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Shield className="h-4 w-4 text-primary" /> Compliance Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex justify-center py-2">
              <ScoreGauge score={complianceSummary.overall_score} label="Overall Score" />
            </div>
            <div className="mt-4 space-y-2">
              {Object.entries(riskScore.category_scores).map(([cat, score]) => (
                <div key={cat} className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground w-28 capitalize">{cat.replace('_', ' ')}</span>
                  <Progress value={score} className="h-1.5 flex-1" />
                  <span className="text-xs font-medium w-8 text-right">{score}</span>
                </div>
              ))}
            </div>
            <Button variant="outline" size="sm" className="w-full mt-4" onClick={() => navigate('/compliance')}>
              View All Findings <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
            </Button>
          </CardContent>
        </Card>

        {/* Risk Findings */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-orange-500" /> Top Findings
              </CardTitle>
              <div className="flex gap-1.5">
                {(['critical', 'high', 'medium', 'low'] as FindingSeverity[]).map(sev => {
                  const count = complianceSummary.finding_counts[sev];
                  if (!count) return null;
                  const cfg = severityConfig[sev];
                  return (
                    <span key={sev} className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${cfg.bg} ${cfg.color}`}>
                      {count} {sev}
                    </span>
                  );
                })}
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {topFindings.map(finding => {
              const cfg = severityConfig[finding.severity];
              const SevIcon = cfg.icon;
              return (
                <div
                  key={finding.finding_id}
                  className="flex items-start gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/50 cursor-pointer"
                  onClick={() => navigate('/compliance')}
                >
                  <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${cfg.bg}`}>
                    <SevIcon className={`h-4 w-4 ${cfg.color}`} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium truncate">{finding.title}</p>
                      <span className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-medium uppercase ${cfg.bg} ${cfg.color}`}>
                        {finding.severity}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{finding.description}</p>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      {/* Getting Started Checklist */}
      <Card className="mb-6">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Getting Started</CardTitle>
            <span className="text-xs text-muted-foreground">{completedSteps}/{checklist.length} completed</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-muted mt-2">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${(completedSteps / checklist.length) * 100}%` }}
            />
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          {checklist.map(({ label, done, href }) => (
            <button
              key={label}
              onClick={() => navigate(href)}
              className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors hover:bg-muted"
            >
              {done ? (
                <CheckCircle2 className="h-4 w-4 text-success shrink-0" />
              ) : (
                <div className="h-4 w-4 rounded-full border-2 border-muted-foreground/30 shrink-0" />
              )}
              <span className={done ? 'text-muted-foreground line-through' : ''}>{label}</span>
              <ArrowRight className="ml-auto h-3.5 w-3.5 text-muted-foreground" />
            </button>
          ))}
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-primary" /> Recent Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { action: 'Website scan completed', detail: 'https://demo-store.com — 12 pages crawled', time: '2 hours ago', icon: Globe },
              { action: 'Brand profile extracted', detail: '6 colors, 3 font families, tone profile generated', time: '2 hours ago', icon: TrendingUp },
              { action: '7 compliance findings detected', detail: '1 critical, 2 high, 2 medium, 1 low, 1 info', time: '2 hours ago', icon: Shield },
              { action: 'Privacy request received', detail: 'Data deletion request from customer.a@example.com', time: '3 days ago', icon: MessageSquare },
            ].map((item, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 mt-0.5">
                  <item.icon className="h-4 w-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{item.action}</p>
                  <p className="text-xs text-muted-foreground">{item.detail}</p>
                </div>
                <span className="text-xs text-muted-foreground shrink-0">{item.time}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </AppLayout>
  );
}

import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspace } from '@/hooks/useWorkspace';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import StatusBadge from '@/components/StatusBadge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import {
  Store, Globe, FileText, MessageSquare, Shield, ArrowRight,
  CheckCircle2, AlertCircle, Clock
} from 'lucide-react';

interface DashboardData {
  storeCount: number;
  scanCount: number;
  completedScans: number;
  brandApproved: boolean;
}

export default function Dashboard() {
  const { currentWorkspace } = useWorkspace();
  const [data, setData] = useState<DashboardData>({ storeCount: 0, scanCount: 0, completedScans: 0, brandApproved: false });
  const navigate = useNavigate();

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

  return (
    <AppLayout>
      <PageHeader title="Dashboard" description={`Welcome to your compliance workspace`} />

      {/* Compliance Score */}
      <div className="grid gap-4 md:grid-cols-4 mb-8">
        {[
          { label: 'Stores', value: data.storeCount, icon: Store },
          { label: 'Scans Run', value: data.scanCount, icon: Globe },
          { label: 'Documents', value: 0, icon: FileText },
          { label: 'Open Requests', value: 0, icon: MessageSquare },
        ].map(({ label, value, icon: Icon }) => (
          <Card key={label}>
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

      {/* Getting Started Checklist */}
      <Card className="mb-8">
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

      {/* Activity Placeholder */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Clock className="h-8 w-8 text-muted-foreground/40 mb-2" />
            <p className="text-sm text-muted-foreground">No activity yet. Connect your first store to get started.</p>
          </div>
        </CardContent>
      </Card>
    </AppLayout>
  );
}

import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspace } from '@/hooks/useWorkspace';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import StatusBadge from '@/components/StatusBadge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Plus, Globe, Search, FileText, Code, LayoutGrid, ArrowLeft, ExternalLink, CheckCircle2, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { getDemoCrawlSummary, getDemoConsentFindings } from '@/lib/demo-data';

interface ScanRow {
  id: string;
  source_url: string;
  status: string;
  created_at: string;
  store_id: string;
}

interface StoreOption {
  id: string;
  store_name: string;
}

export default function Scans() {
  const { currentWorkspace } = useWorkspace();
  const [scans, setScans] = useState<ScanRow[]>([]);
  const [stores, setStores] = useState<StoreOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [selectedStore, setSelectedStore] = useState('');
  const [url, setUrl] = useState('');
  const [selectedScan, setSelectedScan] = useState<ScanRow | null>(null);

  const crawlSummary = getDemoCrawlSummary();
  const consentData = getDemoConsentFindings();

  useEffect(() => {
    if (currentWorkspace) loadData();
  }, [currentWorkspace]);

  async function loadData() {
    const { data: storeData } = await supabase.from('stores').select('id, store_name').eq('workspace_id', currentWorkspace!.id);
    const storeList = (storeData ?? []) as StoreOption[];
    setStores(storeList);

    if (storeList.length > 0) {
      const storeIds = storeList.map(s => s.id);
      const { data: scanData } = await supabase.from('website_scans').select('*').in('store_id', storeIds).order('created_at', { ascending: false });
      setScans((scanData ?? []) as ScanRow[]);
    }
    setLoading(false);
  }

  async function handleStartScan() {
    if (!selectedStore || !url.trim()) return;
    const { error } = await supabase.from('website_scans').insert({
      store_id: selectedStore,
      source_url: url,
      status: 'pending',
    });
    if (error) {
      toast.error('Failed to start scan');
    } else {
      toast.success('Scan queued');
      setOpen(false);
      setUrl('');
      setSelectedStore('');
      loadData();
    }
  }

  const getStoreName = (storeId: string) => stores.find(s => s.id === storeId)?.store_name ?? 'Unknown';

  // ── Scan Detail View ─────────────────────────────────
  if (selectedScan) {
    return (
      <AppLayout>
        <PageHeader
          title="Scan Details"
          description={selectedScan.source_url}
          actions={
            <Button variant="outline" size="sm" onClick={() => setSelectedScan(null)}>
              <ArrowLeft className="mr-1.5 h-3.5 w-3.5" /> Back to Scans
            </Button>
          }
        />

        {/* Progress */}
        <Card className="mb-6">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <StatusBadge status="completed" />
                <span className="text-sm text-muted-foreground">{crawlSummary.total_pages} pages crawled</span>
              </div>
              <span className="text-xs text-muted-foreground">Store: {getStoreName(selectedScan.store_id)}</span>
            </div>
            <Progress value={100} className="h-1.5" />
          </CardContent>
        </Card>

        <Tabs defaultValue="pages" className="space-y-4">
          <TabsList>
            <TabsTrigger value="pages" className="gap-1.5"><LayoutGrid className="h-3.5 w-3.5" /> Page Inventory</TabsTrigger>
            <TabsTrigger value="scripts" className="gap-1.5"><Code className="h-3.5 w-3.5" /> Scripts ({consentData.scripts.length})</TabsTrigger>
            <TabsTrigger value="policies" className="gap-1.5"><FileText className="h-3.5 w-3.5" /> Policy Pages</TabsTrigger>
          </TabsList>

          {/* Page Inventory */}
          <TabsContent value="pages">
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">Crawled Pages</CardTitle>
                  <div className="flex gap-2">
                    {Object.entries(crawlSummary.page_types).map(([type, count]) => (
                      <span key={type} className="inline-flex rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium capitalize">
                        {type}: {count}
                      </span>
                    ))}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-1.5">
                {crawlSummary.pages.map(page => (
                  <div key={page.id} className="flex items-center gap-3 rounded-lg border p-3 text-sm hover:bg-muted/30 transition-colors">
                    <Globe className="h-4 w-4 text-muted-foreground shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{page.title || page.url}</p>
                      <p className="text-xs text-muted-foreground truncate">{page.url}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[10px] capitalize">{page.page_type}</span>
                    {page.has_forms && <span className="shrink-0 rounded-full bg-blue-500/10 text-blue-500 px-2 py-0.5 text-[10px]">Forms</span>}
                    {page.has_policy_links && <span className="shrink-0 rounded-full bg-emerald-500/10 text-emerald-500 px-2 py-0.5 text-[10px]">Policy Links</span>}
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Template Clusters */}
            <Card className="mt-4">
              <CardHeader>
                <CardTitle className="text-base">Template Clusters</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {crawlSummary.template_clusters.map(cluster => (
                    <div key={cluster} className="flex items-center gap-2 rounded-xl border px-3 py-2">
                      <LayoutGrid className="h-3.5 w-3.5 text-primary" />
                      <span className="text-sm font-medium capitalize">{cluster}</span>
                      <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px]">
                        {crawlSummary.pages.filter(p => p.template_cluster === cluster).length} pages
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Scripts Tab */}
          <TabsContent value="scripts">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Detected Scripts</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {consentData.scripts.map(script => (
                  <div key={script.id} className="flex items-center gap-3 rounded-lg border p-3 hover:bg-muted/30 transition-colors">
                    <Code className="h-4 w-4 text-muted-foreground shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{script.script_name}</p>
                      {script.vendor && <p className="text-xs text-muted-foreground">{script.vendor}</p>}
                    </div>
                    <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[10px] capitalize">{script.category}</span>
                    <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[10px]">{script.pages_found} pages</span>
                    {script.consent_required ? (
                      <span className="shrink-0 flex items-center gap-1 rounded-full bg-orange-500/10 text-orange-500 px-2 py-0.5 text-[10px]">
                        <XCircle className="h-2.5 w-2.5" /> Consent Required
                      </span>
                    ) : (
                      <span className="shrink-0 flex items-center gap-1 rounded-full bg-emerald-500/10 text-emerald-500 px-2 py-0.5 text-[10px]">
                        <CheckCircle2 className="h-2.5 w-2.5" /> Functional
                      </span>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Policy Pages Tab */}
          <TabsContent value="policies">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Detected Policy Pages</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {crawlSummary.policy_pages.map(page => (
                  <div key={page.id} className="flex items-center gap-3 rounded-lg border p-3 hover:bg-muted/30 transition-colors">
                    <FileText className="h-4 w-4 text-primary shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{page.title}</p>
                      <p className="text-xs text-muted-foreground truncate">{page.url}</p>
                    </div>
                    <a href={page.url} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground">
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                ))}
                {crawlSummary.policy_pages.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-6">No policy pages detected</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </AppLayout>
    );
  }

  // ── Scans List View ──────────────────────────────────
  return (
    <AppLayout>
      <PageHeader
        title="Website Scans"
        description="Crawl and analyze your store websites"
        actions={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="sm"><Plus className="mr-1.5 h-4 w-4" /> New Scan</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Start a website scan</DialogTitle></DialogHeader>
              <div className="space-y-4 pt-2">
                <div className="space-y-2">
                  <Label>Store</Label>
                  <Select value={selectedStore} onValueChange={setSelectedStore}>
                    <SelectTrigger><SelectValue placeholder="Select a store" /></SelectTrigger>
                    <SelectContent>
                      {stores.map(s => <SelectItem key={s.id} value={s.id}>{s.store_name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Website URL</Label>
                  <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://mystore.com" />
                </div>
                <Button onClick={handleStartScan} disabled={!selectedStore || !url.trim()} className="w-full">
                  <Search className="mr-1.5 h-4 w-4" /> Start Scan
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        }
      />

      {scans.length === 0 && !loading ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Globe className="h-10 w-10 text-muted-foreground/40 mb-3" />
            <p className="text-sm text-muted-foreground mb-4">No scans yet. Start your first website scan.</p>
            <Button size="sm" onClick={() => setOpen(true)}><Plus className="mr-1.5 h-4 w-4" /> New Scan</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {scans.map(scan => (
            <Card
              key={scan.id}
              className="cursor-pointer transition-colors hover:border-primary/30"
              onClick={() => setSelectedScan(scan)}
            >
              <CardContent className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                    <Globe className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{scan.source_url}</p>
                    <p className="text-xs text-muted-foreground">{getStoreName(scan.store_id)}</p>
                  </div>
                </div>
                <StatusBadge status={scan.status} />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </AppLayout>
  );
}

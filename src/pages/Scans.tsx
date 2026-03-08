import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspace } from '@/hooks/useWorkspace';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import StatusBadge from '@/components/StatusBadge';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Globe, Search } from 'lucide-react';
import { toast } from 'sonner';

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
            <Card key={scan.id}>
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

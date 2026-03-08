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
import { Plus, Store as StoreIcon, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';

interface StoreRow {
  id: string;
  store_name: string;
  storefront_url: string | null;
  status: string;
  contact_email: string | null;
  created_at: string;
}

export default function Stores() {
  const { currentWorkspace } = useWorkspace();
  const { user } = useAuth();
  const [stores, setStores] = useState<StoreRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [storeName, setStoreName] = useState('');
  const [contactEmail, setContactEmail] = useState('');

  useEffect(() => {
    if (currentWorkspace) loadStores();
  }, [currentWorkspace]);

  async function loadStores() {
    const { data } = await supabase.from('stores').select('*').eq('workspace_id', currentWorkspace!.id).order('created_at', { ascending: false });
    setStores((data ?? []) as StoreRow[]);
    setLoading(false);
  }

  async function handleAdd() {
    if (!storeName.trim() || !currentWorkspace) return;
    const { error } = await supabase.from('stores').insert({
      workspace_id: currentWorkspace.id,
      store_name: storeName,
      contact_email: contactEmail || user?.email || '',
      status: 'pending',
    });
    if (error) {
      toast.error('Failed to add store');
    } else {
      toast.success('Store added');
      setOpen(false);
      setStoreName('');
      setContactEmail('');
      loadStores();
    }
  }

  return (
    <AppLayout>
      <PageHeader
        title="Stores"
        description="Manage your connected Shopify stores"
        actions={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="sm"><Plus className="mr-1.5 h-4 w-4" /> Add Store</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Add a store</DialogTitle></DialogHeader>
              <div className="space-y-4 pt-2">
                <div className="space-y-2">
                  <Label>Store name</Label>
                  <Input value={storeName} onChange={(e) => setStoreName(e.target.value)} placeholder="My Store" />
                </div>
                <div className="space-y-2">
                  <Label>Contact email</Label>
                  <Input type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} placeholder="privacy@store.com" />
                </div>
                <Button onClick={handleAdd} disabled={!storeName.trim()} className="w-full">Add Store</Button>
              </div>
            </DialogContent>
          </Dialog>
        }
      />

      {stores.length === 0 && !loading ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <StoreIcon className="h-10 w-10 text-muted-foreground/40 mb-3" />
            <p className="text-sm text-muted-foreground mb-4">No stores connected yet</p>
            <Button size="sm" onClick={() => setOpen(true)}><Plus className="mr-1.5 h-4 w-4" /> Add your first store</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {stores.map(store => (
            <Card key={store.id}>
              <CardContent className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                    <StoreIcon className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{store.store_name}</p>
                    <p className="text-xs text-muted-foreground">{store.contact_email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={store.status} />
                  {store.storefront_url && (
                    <a href={store.storefront_url} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground">
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </AppLayout>
  );
}

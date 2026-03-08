import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWorkspace } from '@/hooks/useWorkspace';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, ArrowRight, Building2, Globe, Store } from 'lucide-react';
import { toast } from 'sonner';

type Step = 'workspace' | 'store' | 'url';

export default function Onboarding() {
  const [step, setStep] = useState<Step>('workspace');
  const [workspaceName, setWorkspaceName] = useState('');
  const [storeName, setStoreName] = useState('');
  const [storefrontUrl, setStorefrontUrl] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const { createWorkspace, currentWorkspace } = useWorkspace();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [storeId, setStoreId] = useState<string | null>(null);

  const handleCreateWorkspace = async () => {
    if (!workspaceName.trim()) return;
    setLoading(true);
    const ws = await createWorkspace(workspaceName);
    if (ws) {
      setStep('store');
    } else {
      toast.error('Failed to create workspace');
    }
    setLoading(false);
  };

  const handleCreateStore = async () => {
    if (!storeName.trim() || !currentWorkspace) return;
    setLoading(true);
    const { data, error } = await supabase.from('stores').insert({
      workspace_id: currentWorkspace.id,
      store_name: storeName,
      contact_email: contactEmail || user?.email || '',
      status: 'pending',
    }).select().single();

    if (error) {
      toast.error('Failed to create store');
    } else {
      setStoreId(data.id);
      setStep('url');
    }
    setLoading(false);
  };

  const handleSubmitUrl = async () => {
    if (!storefrontUrl.trim() || !storeId) return;
    setLoading(true);

    await supabase.from('stores').update({ storefront_url: storefrontUrl }).eq('id', storeId);
    
    // Create a website scan record
    await supabase.from('website_scans').insert({
      store_id: storeId,
      source_url: storefrontUrl,
      status: 'pending',
    });

    toast.success('Store setup complete! Scan queued.');
    navigate('/dashboard');
    setLoading(false);
  };

  const steps = [
    { key: 'workspace', label: 'Workspace', icon: Building2 },
    { key: 'store', label: 'Store', icon: Store },
    { key: 'url', label: 'Website', icon: Globe },
  ] as const;

  const currentStepIndex = steps.findIndex(s => s.key === step);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-lg animate-fade-in">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
            <Shield className="h-6 w-6 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">Set up your workspace</h1>
          <p className="mt-1 text-sm text-muted-foreground">Complete these steps to get started</p>
        </div>

        {/* Step indicator */}
        <div className="mb-6 flex items-center justify-center gap-2">
          {steps.map((s, i) => (
            <div key={s.key} className="flex items-center gap-2">
              <div className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-medium ${
                i <= currentStepIndex ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
              }`}>
                {i + 1}
              </div>
              <span className={`text-xs hidden sm:inline ${i <= currentStepIndex ? 'text-foreground' : 'text-muted-foreground'}`}>
                {s.label}
              </span>
              {i < steps.length - 1 && <div className="mx-2 h-px w-8 bg-border" />}
            </div>
          ))}
        </div>

        <Card>
          <CardContent className="p-6">
            {step === 'workspace' && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-lg font-medium">Create your workspace</h2>
                  <p className="text-sm text-muted-foreground">This is where you'll manage your compliance.</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="wsName">Workspace name</Label>
                  <Input id="wsName" value={workspaceName} onChange={(e) => setWorkspaceName(e.target.value)} placeholder="My Agency" />
                </div>
                <Button onClick={handleCreateWorkspace} disabled={loading || !workspaceName.trim()} className="w-full">
                  Continue <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            )}

            {step === 'store' && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-lg font-medium">Add your store</h2>
                  <p className="text-sm text-muted-foreground">Tell us about the Shopify store you want to protect.</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="storeName">Store name</Label>
                  <Input id="storeName" value={storeName} onChange={(e) => setStoreName(e.target.value)} placeholder="My Store" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contactEmail">Contact email</Label>
                  <Input id="contactEmail" type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} placeholder="privacy@mystore.com" />
                </div>
                <Button onClick={handleCreateStore} disabled={loading || !storeName.trim()} className="w-full">
                  Continue <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            )}

            {step === 'url' && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-lg font-medium">Submit your website</h2>
                  <p className="text-sm text-muted-foreground">We'll scan your site to extract brand and compliance data.</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="url">Storefront URL</Label>
                  <Input id="url" value={storefrontUrl} onChange={(e) => setStorefrontUrl(e.target.value)} placeholder="https://mystore.com" />
                </div>
                <Button onClick={handleSubmitUrl} disabled={loading || !storefrontUrl.trim()} className="w-full">
                  Complete setup <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

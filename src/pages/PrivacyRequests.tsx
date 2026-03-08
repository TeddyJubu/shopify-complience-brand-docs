import { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import {
  MessageSquare, Plus, Mail, Clock, CheckCircle2, AlertCircle,
  ChevronRight, Eye, Trash2, PencilLine, LogOut, Download
} from 'lucide-react';
import { getDemoPrivacyRequests, type DemoPrivacyRequest } from '@/lib/demo-data';
import { toast } from 'sonner';

const statusConfig: Record<string, { color: string; bg: string }> = {
  new: { color: 'text-blue-500', bg: 'bg-blue-500/10' },
  under_review: { color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
  in_progress: { color: 'text-orange-500', bg: 'bg-orange-500/10' },
  completed: { color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
  rejected: { color: 'text-red-500', bg: 'bg-red-500/10' },
};

const typeConfig: Record<string, { label: string; icon: typeof Eye }> = {
  access: { label: 'Data Access', icon: Eye },
  deletion: { label: 'Data Deletion', icon: Trash2 },
  correction: { label: 'Data Correction', icon: PencilLine },
  opt_out: { label: 'Opt Out', icon: LogOut },
  portability: { label: 'Data Portability', icon: Download },
};

function StatusDot({ status }: { status: string }) {
  const cfg = statusConfig[status] ?? statusConfig.new;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-semibold capitalize ${cfg.bg} ${cfg.color}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.color.replace('text-', 'bg-')}`} />
      {status.replace('_', ' ')}
    </span>
  );
}

export default function PrivacyRequests() {
  const [requests] = useState<DemoPrivacyRequest[]>(getDemoPrivacyRequests());
  const [selectedRequest, setSelectedRequest] = useState<DemoPrivacyRequest | null>(null);
  const [newOpen, setNewOpen] = useState(false);
  const [newType, setNewType] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newDesc, setNewDesc] = useState('');

  const handleCreate = () => {
    if (!newType || !newEmail.trim()) return;
    toast.success('Privacy request created (demo)');
    setNewOpen(false);
    setNewType('');
    setNewEmail('');
    setNewDesc('');
  };

  const openCount = requests.filter(r => r.status !== 'completed' && r.status !== 'rejected').length;

  // ── Request Detail ──────────────────────────────────
  if (selectedRequest) {
    const tCfg = typeConfig[selectedRequest.type];
    const TIcon = tCfg?.icon ?? Eye;
    return (
      <AppLayout>
        <PageHeader
          title="Privacy Request"
          description={`${tCfg?.label ?? selectedRequest.type} request from ${selectedRequest.requester_email}`}
          actions={
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setSelectedRequest(null)}>
                ← Back
              </Button>
              {selectedRequest.status !== 'completed' && (
                <Button size="sm" onClick={() => toast.success('Status updated (demo)')}>
                  Mark as Complete
                </Button>
              )}
            </div>
          }
        />

        {/* Summary */}
        <Card className="mb-6">
          <CardContent className="p-5">
            <div className="grid gap-4 md:grid-cols-4">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Type</p>
                <div className="flex items-center gap-1.5">
                  <TIcon className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium">{tCfg?.label}</span>
                </div>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Requester</p>
                <div className="flex items-center gap-1.5">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{selectedRequest.requester_email}</span>
                </div>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Status</p>
                <StatusDot status={selectedRequest.status} />
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Submitted</p>
                <span className="text-sm">{new Date(selectedRequest.created_at).toLocaleDateString()}</span>
              </div>
            </div>
            <div className="mt-4 rounded-lg bg-muted/50 p-3">
              <p className="text-sm text-muted-foreground">{selectedRequest.description}</p>
            </div>
          </CardContent>
        </Card>

        {/* Activity Timeline */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Activity Timeline</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative">
              <div className="absolute left-3 top-0 bottom-0 w-px bg-border" />
              <div className="space-y-4">
                {selectedRequest.activity.map((event, i) => (
                  <div key={i} className="flex items-start gap-4 relative">
                    <div className="relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-background border-2 border-primary">
                      <div className="h-2 w-2 rounded-full bg-primary" />
                    </div>
                    <div className="flex-1 min-w-0 pb-2">
                      <p className="text-sm font-medium">{event.action}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-muted-foreground">{event.user}</span>
                        <span className="text-xs text-muted-foreground">·</span>
                        <span className="text-xs text-muted-foreground">{new Date(event.timestamp).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </AppLayout>
    );
  }

  // ── Request List ────────────────────────────────────
  return (
    <AppLayout>
      <PageHeader
        title="Privacy Requests"
        description="Manage data subject access requests (DSAR)"
        actions={
          <Dialog open={newOpen} onOpenChange={setNewOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="mr-1.5 h-4 w-4" /> New Request
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Create Privacy Request</DialogTitle></DialogHeader>
              <div className="space-y-4 pt-2">
                <div className="space-y-2">
                  <Label>Request Type</Label>
                  <Select value={newType} onValueChange={setNewType}>
                    <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                    <SelectContent>
                      {Object.entries(typeConfig).map(([key, cfg]) => (
                        <SelectItem key={key} value={key}>{cfg.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Requester Email</Label>
                  <Input type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} placeholder="customer@example.com" />
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea value={newDesc} onChange={(e) => setNewDesc(e.target.value)} placeholder="Describe the request..." rows={3} />
                </div>
                <Button onClick={handleCreate} disabled={!newType || !newEmail.trim()} className="w-full">
                  Create Request
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        }
      />

      {/* Summary */}
      <div className="grid gap-4 md:grid-cols-3 mb-6">
        <Card>
          <CardContent className="p-5 text-center">
            <p className="text-3xl font-bold">{requests.length}</p>
            <p className="text-xs text-muted-foreground mt-1">Total Requests</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 text-center">
            <p className="text-3xl font-bold text-orange-500">{openCount}</p>
            <p className="text-xs text-muted-foreground mt-1">Open</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 text-center">
            <p className="text-3xl font-bold text-emerald-500">{requests.filter(r => r.status === 'completed').length}</p>
            <p className="text-xs text-muted-foreground mt-1">Completed</p>
          </CardContent>
        </Card>
      </div>

      {/* Request List */}
      <div className="space-y-3">
        {requests.map(req => {
          const tCfg = typeConfig[req.type];
          const TIcon = tCfg?.icon ?? Eye;
          return (
            <Card
              key={req.id}
              className="cursor-pointer transition-colors hover:border-primary/30"
              onClick={() => setSelectedRequest(req)}
            >
              <CardContent className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 shrink-0">
                    <TIcon className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium">{tCfg?.label}</p>
                      <StatusDot status={req.status} />
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Mail className="h-3 w-3 text-muted-foreground" />
                      <p className="text-xs text-muted-foreground">{req.requester_email}</p>
                      <span className="text-xs text-muted-foreground">·</span>
                      <Clock className="h-3 w-3 text-muted-foreground" />
                      <p className="text-xs text-muted-foreground">{new Date(req.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
              </CardContent>
            </Card>
          );
        })}
      </div>
    </AppLayout>
  );
}

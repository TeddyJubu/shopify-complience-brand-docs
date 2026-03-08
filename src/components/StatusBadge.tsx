import { cn } from '@/lib/utils';

const statusStyles: Record<string, string> = {
  pending: 'bg-warning/10 text-warning border-warning/20',
  connected: 'bg-success/10 text-success border-success/20',
  completed: 'bg-success/10 text-success border-success/20',
  approved: 'bg-success/10 text-success border-success/20',
  published: 'bg-primary/10 text-primary border-primary/20',
  draft: 'bg-muted text-muted-foreground border-border',
  crawling: 'bg-primary/10 text-primary border-primary/20',
  processing: 'bg-primary/10 text-primary border-primary/20',
  failed: 'bg-destructive/10 text-destructive border-destructive/20',
  error: 'bg-destructive/10 text-destructive border-destructive/20',
  disconnected: 'bg-muted text-muted-foreground border-border',
  new: 'bg-primary/10 text-primary border-primary/20',
  under_review: 'bg-warning/10 text-warning border-warning/20',
  in_progress: 'bg-primary/10 text-primary border-primary/20',
  rejected: 'bg-destructive/10 text-destructive border-destructive/20',
};

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span className={cn(
      'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize',
      statusStyles[status] ?? 'bg-muted text-muted-foreground border-border'
    )}>
      {status.replace(/_/g, ' ')}
    </span>
  );
}

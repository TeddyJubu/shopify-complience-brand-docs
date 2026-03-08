import { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
    Shield, AlertCircle, AlertTriangle, CheckCircle2, Info, ExternalLink,
    Filter, ChevronDown, ChevronUp, Globe2, FileText
} from 'lucide-react';
import { getDemoComplianceFindings, getDemoRiskScore } from '@/lib/demo-data';
import type { FindingSeverity, ComplianceFinding } from '@/lib/api-contracts';

const severityConfig: Record<FindingSeverity, { icon: typeof AlertCircle; color: string; bg: string; border: string }> = {
    critical: { icon: AlertCircle, color: 'text-red-500', bg: 'bg-red-500/10', border: 'border-red-500/20' },
    high: { icon: AlertTriangle, color: 'text-orange-500', bg: 'bg-orange-500/10', border: 'border-orange-500/20' },
    medium: { icon: AlertTriangle, color: 'text-yellow-500', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20' },
    low: { icon: Info, color: 'text-blue-500', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
    info: { icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
};

const severityOrder: FindingSeverity[] = ['critical', 'high', 'medium', 'low', 'info'];

function ScoreGauge({ score }: { score: number }) {
    const circumference = 2 * Math.PI * 44;
    const offset = circumference - (score / 100) * circumference;
    const color = score >= 80 ? '#22c55e' : score >= 60 ? '#eab308' : score >= 40 ? '#f97316' : '#ef4444';

    return (
        <div className="relative h-28 w-28">
            <svg className="h-28 w-28 -rotate-90" viewBox="0 0 96 96">
                <circle cx="48" cy="48" r="44" fill="none" stroke="currentColor" strokeWidth="5" className="text-muted/30" />
                <circle cx="48" cy="48" r="44" fill="none" stroke={color} strokeWidth="5" strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" className="transition-all duration-1000 ease-out" />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold">{score}</span>
                <span className="text-[10px] text-muted-foreground">/ 100</span>
            </div>
        </div>
    );
}

function FindingCard({ finding, expanded, onToggle }: { finding: ComplianceFinding; expanded: boolean; onToggle: () => void }) {
    const cfg = severityConfig[finding.severity];
    const SevIcon = cfg.icon;

    return (
        <Card className={`transition-all ${cfg.border} ${finding.is_resolved ? 'opacity-60' : ''}`}>
            <CardContent className="p-0">
                <button
                    onClick={onToggle}
                    className="flex w-full items-start gap-3 p-4 text-left hover:bg-muted/30 transition-colors"
                >
                    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${cfg.bg}`}>
                        <SevIcon className={`h-4.5 w-4.5 ${cfg.color}`} />
                    </div>
                    <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                            <p className="text-sm font-medium">{finding.title}</p>
                            <span className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase ${cfg.bg} ${cfg.color}`}>
                                {finding.severity}
                            </span>
                            {finding.jurisdiction_scope !== 'global' && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">
                                    <Globe2 className="h-2.5 w-2.5" /> {finding.jurisdiction_scope.toUpperCase()}
                                </span>
                            )}
                            {finding.is_resolved && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] text-emerald-500 font-medium">
                                    <CheckCircle2 className="h-2.5 w-2.5" /> Resolved
                                </span>
                            )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{finding.description}</p>
                    </div>
                    {expanded ? <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0 mt-1" /> : <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0 mt-1" />}
                </button>

                {expanded && (
                    <div className="border-t px-4 pb-4 pt-3 space-y-4">
                        {/* Evidence */}
                        {finding.evidence_refs.length > 0 && (
                            <div>
                                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Evidence</h4>
                                <div className="space-y-2">
                                    {finding.evidence_refs.map(ev => (
                                        <div key={ev.id} className="flex items-start gap-2 rounded-lg bg-muted/50 p-2.5">
                                            <ExternalLink className="h-3.5 w-3.5 text-muted-foreground shrink-0 mt-0.5" />
                                            <div className="min-w-0">
                                                <a href={ev.source_url} className="text-xs font-medium text-primary hover:underline truncate block">{ev.source_url}</a>
                                                {ev.excerpt && <p className="text-xs text-muted-foreground mt-0.5 italic">"{ev.excerpt}"</p>}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Remediation */}
                        <div>
                            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                                Remediation
                                <span className={`ml-2 rounded px-1.5 py-0.5 text-[10px] font-medium ${cfg.bg} ${cfg.color} capitalize`}>
                                    {finding.remediation_type}
                                </span>
                            </h4>
                            <div className="rounded-lg bg-muted/50 p-3">
                                <p className="text-xs text-foreground leading-relaxed">{finding.remediation_guidance}</p>
                            </div>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

export default function ComplianceFindings() {
    const findings = getDemoComplianceFindings();
    const riskScore = getDemoRiskScore();
    const [expandedId, setExpandedId] = useState<string | null>(null);
    const [filter, setFilter] = useState<string>('all');

    const filtered = filter === 'all' ? findings : findings.filter(f => f.severity === filter);
    const sorted = [...filtered].sort((a, b) => severityOrder.indexOf(a.severity) - severityOrder.indexOf(b.severity));

    return (
        <AppLayout>
            <PageHeader
                title="Compliance Findings"
                description="Rule-based compliance analysis with evidence and remediation guidance"
            />

            {/* Score + Summary */}
            <div className="grid gap-4 lg:grid-cols-4 mb-6">
                <Card className="lg:col-span-1">
                    <CardContent className="flex flex-col items-center justify-center p-6">
                        <ScoreGauge score={riskScore.overall_score} />
                        <p className="text-xs text-muted-foreground mt-2">Compliance Score</p>
                    </CardContent>
                </Card>

                <Card className="lg:col-span-3">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-base">Finding Summary</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-5 gap-3 mb-4">
                            {severityOrder.map(sev => {
                                const count = riskScore.finding_summary[sev];
                                const cfg = severityConfig[sev];
                                const SevIcon = cfg.icon;
                                return (
                                    <button
                                        key={sev}
                                        onClick={() => setFilter(filter === sev ? 'all' : sev)}
                                        className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 transition-all hover:border-primary/30 ${filter === sev ? 'border-primary bg-primary/5' : ''}`}
                                    >
                                        <SevIcon className={`h-5 w-5 ${cfg.color}`} />
                                        <span className="text-xl font-bold">{count}</span>
                                        <span className="text-[10px] text-muted-foreground capitalize">{sev}</span>
                                    </button>
                                );
                            })}
                        </div>
                        <div className="space-y-2">
                            {Object.entries(riskScore.category_scores).map(([cat, score]) => (
                                <div key={cat} className="flex items-center gap-3">
                                    <span className="text-xs text-muted-foreground w-32 capitalize">{cat.replace('_', ' ')}</span>
                                    <Progress value={score} className="h-1.5 flex-1" />
                                    <span className="text-xs font-medium w-8 text-right">{score}</span>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Explanation */}
            <Card className="mb-6">
                <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                        <Shield className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                        <p className="text-sm text-muted-foreground leading-relaxed">{riskScore.explanation}</p>
                    </div>
                </CardContent>
            </Card>

            {/* Filter bar */}
            <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-muted-foreground">
                    {sorted.length} finding{sorted.length !== 1 ? 's' : ''}{filter !== 'all' ? ` (${filter})` : ''}
                </p>
                <Select value={filter} onValueChange={setFilter}>
                    <SelectTrigger className="w-36 h-8">
                        <Filter className="h-3.5 w-3.5 mr-1.5" />
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Severities</SelectItem>
                        {severityOrder.map(sev => (
                            <SelectItem key={sev} value={sev} className="capitalize">{sev}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {/* Findings List */}
            <div className="space-y-3">
                {sorted.map(finding => (
                    <FindingCard
                        key={finding.finding_id}
                        finding={finding}
                        expanded={expandedId === finding.finding_id}
                        onToggle={() => setExpandedId(expandedId === finding.finding_id ? null : finding.finding_id)}
                    />
                ))}
            </div>
        </AppLayout>
    );
}

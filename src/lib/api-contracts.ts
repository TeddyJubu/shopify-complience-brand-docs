// ============================================================
// Advanced Compliance Engine — API Contracts & Data Types
// ============================================================

// ── Evidence ──────────────────────────────────────────────────
export interface EvidenceRef {
    id: string;
    source_url: string;
    page_title?: string;
    excerpt?: string;
    screenshot_url?: string;
    captured_at: string;
}

// ── Brand Profile Contract ────────────────────────────────────
export interface BrandColor {
    hex: string;
    hsl: string;
    role: 'primary' | 'secondary' | 'accent' | 'background' | 'surface' | 'text';
    confidence: number;
}

export interface BrandTypography {
    font_family: string;
    fallback_stack: string;
    role: 'heading' | 'body' | 'accent' | 'code';
    weight: string;
    size_range?: string;
    confidence: number;
}

export interface BrandProfileContract {
    brand_name: string;
    logos: { url: string; type: 'primary' | 'mark' | 'wordmark' | 'favicon' }[];
    colors: BrandColor[];
    typography: BrandTypography[];
    spacing: { base_unit: number; scale: number[]; confidence: number };
    border_radius: { base: string; scale: string[]; confidence: number };
    imagery_style: string;
    tone_profile: {
        formality: number;  // 0-100
        warmth: number;
        technicality: number;
        summary: string;
    };
    layout_density: 'compact' | 'comfortable' | 'spacious';
    confidence_scores: Record<string, number>;
    evidence_refs: EvidenceRef[];
}

// ── Compliance Findings ───────────────────────────────────────
export type FindingSeverity = 'critical' | 'high' | 'medium' | 'low' | 'info';
export type RemediationType = 'automated' | 'manual' | 'recommendation';

export interface ComplianceFinding {
    finding_id: string;
    severity: FindingSeverity;
    rule_id: string;
    rule_key: string;
    title: string;
    description: string;
    evidence_refs: EvidenceRef[];
    remediation_type: RemediationType;
    remediation_guidance: string;
    jurisdiction_scope: string;
    is_resolved: boolean;
    created_at: string;
}

export interface ComplianceSummary {
    store_id: string;
    scan_id: string;
    overall_score: number;
    finding_counts: Record<FindingSeverity, number>;
    top_findings: ComplianceFinding[];
    category_scores: Record<string, number>;
    last_scanned: string;
}

// ── Document Blueprint ────────────────────────────────────────
export interface BlueprintClause {
    clause_key: string;
    title: string;
    text: string;
    status: 'present' | 'missing' | 'weak' | 'generated';
    is_required: boolean;
    provenance: string;
}

export interface BlueprintSection {
    title: string;
    clauses: BlueprintClause[];
    status: 'complete' | 'partial' | 'missing';
}

export interface DocumentBlueprint {
    document_type: string;
    jurisdiction_pack: string;
    sections: BlueprintSection[];
    placeholders: { key: string; label: string; description: string; required: boolean }[];
    required_inputs: { key: string; label: string; type: string; answered: boolean }[];
    warnings: string[];
    provenance: Record<string, { source: string; confidence: number }>;
}

// ── Consent Findings ──────────────────────────────────────────
export type ConsentAlignment = 'aligned' | 'misconfigured' | 'missing' | 'unknown';

export interface DetectedScript {
    id: string;
    script_name: string;
    script_url?: string;
    category: string;
    vendor?: string;
    consent_required: boolean;
    is_first_party: boolean;
    pages_found: number;
}

export interface ConsentFindingContract {
    store_id: string;
    scan_id: string;
    banner_detected: boolean;
    banner_provider?: string;
    alignment: ConsentAlignment;
    detected_categories: string[];
    configured_categories: string[];
    uncovered_categories: string[];
    scripts: DetectedScript[];
    recommendations: { title: string; description: string; priority: FindingSeverity }[];
}

// ── Risk Score ────────────────────────────────────────────────
export interface RiskScoreContract {
    store_id: string;
    scan_id: string;
    overall_score: number;
    category_scores: Record<string, number>;
    finding_summary: Record<FindingSeverity, number>;
    explanation: string;
    evidence_refs: EvidenceRef[];
    scored_at: string;
}

// ── Crawl/Page Inventory ──────────────────────────────────────
export interface CrawlPage {
    id: string;
    url: string;
    page_type: string;
    template_cluster?: string;
    title?: string;
    has_forms: boolean;
    has_policy_links: boolean;
}

export interface CrawlSummary {
    scan_id: string;
    total_pages: number;
    page_types: Record<string, number>;
    template_clusters: string[];
    policy_pages: CrawlPage[];
    pages: CrawlPage[];
}

// ── Webhook Events ────────────────────────────────────────────
export type WebhookEventType =
    | 'analysis.started'
    | 'analysis.completed'
    | 'analysis.failed'
    | 'document.blueprint.ready'
    | 'compliance.findings.updated';

export interface WebhookEvent {
    event: WebhookEventType;
    timestamp: string;
    payload: {
        store_id: string;
        scan_id?: string;
        document_type?: string;
        metadata?: Record<string, unknown>;
    };
}

// ── API Endpoints (request/response shapes) ───────────────────
export interface AnalyzeSiteRequest {
    store_id: string;
    source_url: string;
    options?: {
        crawl_depth?: number;
        include_screenshots?: boolean;
        jurisdiction?: string;
    };
}

export interface AnalyzeSiteResponse {
    scan_id: string;
    status: 'pending' | 'crawling' | 'processing' | 'completed' | 'failed';
    estimated_duration_seconds?: number;
}

export interface ScanStatusResponse {
    scan_id: string;
    status: 'pending' | 'crawling' | 'processing' | 'completed' | 'failed';
    progress?: {
        pages_crawled: number;
        pages_total: number;
        current_phase: string;
    };
    started_at?: string;
    completed_at?: string;
}

export interface GenerateDocumentRequest {
    store_id: string;
    document_type: string;
    jurisdiction_pack?: string;
    answers?: Record<string, string>;
}

export interface GenerateDocumentResponse {
    blueprint_id: string;
    status: 'pending_inputs' | 'ready' | 'generated' | 'error';
    required_inputs?: { key: string; label: string; type: string }[];
    document_content?: string;
}

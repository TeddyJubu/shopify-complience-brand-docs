// ============================================================
// Demo Data — Realistic mock data for all engine services
// ============================================================
import type {
    BrandProfileContract,
    ComplianceSummary,
    ComplianceFinding,
    DocumentBlueprint,
    ConsentFindingContract,
    RiskScoreContract,
    CrawlSummary,
    DetectedScript,
    EvidenceRef,
} from './api-contracts';

// ── Helpers ───────────────────────────────────────────────────
const id = () => crypto.randomUUID();
const now = () => new Date().toISOString();

// ── Evidence ──────────────────────────────────────────────────
const demoEvidence: EvidenceRef[] = [
    { id: id(), source_url: 'https://demo-store.com/', page_title: 'Homepage', excerpt: 'Multiple third-party scripts detected loading before consent.', captured_at: now() },
    { id: id(), source_url: 'https://demo-store.com/privacy-policy', page_title: 'Privacy Policy', excerpt: 'Last updated date is over 18 months old.', captured_at: now() },
    { id: id(), source_url: 'https://demo-store.com/contact', page_title: 'Contact Us', excerpt: 'Physical business address not found on contact page.', captured_at: now() },
    { id: id(), source_url: 'https://demo-store.com/products/widget-pro', page_title: 'Widget Pro — Product Page', excerpt: 'Product page includes Facebook Pixel and Google Analytics without consent gate.', captured_at: now() },
    { id: id(), source_url: 'https://demo-store.com/terms', page_title: 'Terms of Service', excerpt: 'Terms do not reference dispute resolution or governing law.', captured_at: now() },
];

// ── Brand Profile ─────────────────────────────────────────────
export function getDemoBrandProfile(): BrandProfileContract {
    return {
        brand_name: 'Demo Store',
        logos: [
            { url: '/placeholder.svg', type: 'primary' },
            { url: '/placeholder.svg', type: 'favicon' },
        ],
        colors: [
            { hex: '#6C5CE7', hsl: 'hsl(249, 75%, 64%)', role: 'primary', confidence: 0.95 },
            { hex: '#00CEC9', hsl: 'hsl(178, 100%, 40%)', role: 'secondary', confidence: 0.88 },
            { hex: '#FD79A8', hsl: 'hsl(341, 97%, 73%)', role: 'accent', confidence: 0.82 },
            { hex: '#FAFAFA', hsl: 'hsl(0, 0%, 98%)', role: 'background', confidence: 0.97 },
            { hex: '#FFFFFF', hsl: 'hsl(0, 0%, 100%)', role: 'surface', confidence: 0.99 },
            { hex: '#2D3436', hsl: 'hsl(184, 9%, 18%)', role: 'text', confidence: 0.96 },
        ],
        typography: [
            { font_family: 'Inter', fallback_stack: 'system-ui, sans-serif', role: 'heading', weight: '700', size_range: '24px–48px', confidence: 0.92 },
            { font_family: 'Inter', fallback_stack: 'system-ui, sans-serif', role: 'body', weight: '400', size_range: '14px–16px', confidence: 0.94 },
            { font_family: 'JetBrains Mono', fallback_stack: 'monospace', role: 'code', weight: '400', confidence: 0.78 },
        ],
        spacing: { base_unit: 8, scale: [4, 8, 12, 16, 24, 32, 48, 64], confidence: 0.85 },
        border_radius: { base: '8px', scale: ['4px', '8px', '12px', '16px', '9999px'], confidence: 0.88 },
        imagery_style: 'Clean product photography with white backgrounds and subtle drop shadows',
        tone_profile: {
            formality: 45,
            warmth: 72,
            technicality: 30,
            summary: 'Friendly and approachable with a casual, conversational tone. Avoids jargon and uses inclusive language.',
        },
        layout_density: 'comfortable',
        confidence_scores: {
            colors: 0.93,
            typography: 0.91,
            spacing: 0.85,
            tone: 0.79,
            layout: 0.82,
        },
        evidence_refs: demoEvidence.slice(0, 2),
    };
}

// ── Compliance Findings ───────────────────────────────────────
export function getDemoComplianceFindings(): ComplianceFinding[] {
    return [
        {
            finding_id: id(), severity: 'critical', rule_id: id(), rule_key: 'consent_before_scripts',
            title: 'Third-party scripts load before consent',
            description: 'Google Analytics, Facebook Pixel, and Hotjar scripts are loading on page load before the user has interacted with any consent banner. This violates GDPR Article 6 and ePrivacy Directive requirements.',
            evidence_refs: [demoEvidence[0], demoEvidence[3]],
            remediation_type: 'manual',
            remediation_guidance: 'Implement a consent management platform that blocks these scripts until the user provides explicit consent. Configure Google Tag Manager consent mode or equivalent.',
            jurisdiction_scope: 'gdpr', is_resolved: false, created_at: now(),
        },
        {
            finding_id: id(), severity: 'high', rule_id: id(), rule_key: 'privacy_policy_stale',
            title: 'Privacy policy is outdated',
            description: 'The privacy policy was last updated over 18 months ago. Regulations and your data practices may have changed since then.',
            evidence_refs: [demoEvidence[1]],
            remediation_type: 'recommendation',
            remediation_guidance: 'Review and update the privacy policy to reflect current data practices. Use the document blueprint generator to create a refreshed version.',
            jurisdiction_scope: 'global', is_resolved: false, created_at: now(),
        },
        {
            finding_id: id(), severity: 'high', rule_id: id(), rule_key: 'missing_contact_address',
            title: 'Physical business address not disclosed',
            description: 'No physical business address was found on the website. Many jurisdictions require a physical address for consumer trust and legal correspondence.',
            evidence_refs: [demoEvidence[2]],
            remediation_type: 'manual',
            remediation_guidance: 'Add your registered business address to the Contact page and footer. This is required in the EU, California, and most e-commerce regulations.',
            jurisdiction_scope: 'global', is_resolved: false, created_at: now(),
        },
        {
            finding_id: id(), severity: 'medium', rule_id: id(), rule_key: 'terms_missing_dispute_resolution',
            title: 'Terms of Service missing dispute resolution',
            description: 'The Terms of Service do not include a dispute resolution clause or governing law specification.',
            evidence_refs: [demoEvidence[4]],
            remediation_type: 'recommendation',
            remediation_guidance: 'Add a dispute resolution section specifying the governing jurisdiction, arbitration preferences, and contact method for disputes.',
            jurisdiction_scope: 'global', is_resolved: false, created_at: now(),
        },
        {
            finding_id: id(), severity: 'medium', rule_id: id(), rule_key: 'no_cookie_policy',
            title: 'No dedicated cookie policy found',
            description: 'No standalone cookie policy page was detected. While some information may be in the privacy policy, a dedicated page improves transparency.',
            evidence_refs: [],
            remediation_type: 'recommendation',
            remediation_guidance: 'Create a dedicated Cookie Policy page that describes the cookies used, their purpose, duration, and how users can manage preferences.',
            jurisdiction_scope: 'gdpr', is_resolved: false, created_at: now(),
        },
        {
            finding_id: id(), severity: 'low', rule_id: id(), rule_key: 'dsar_no_form',
            title: 'No DSAR intake form available',
            description: 'There is no visible way for customers to submit data subject access requests (DSAR). This makes it harder for customers to exercise their rights.',
            evidence_refs: [],
            remediation_type: 'recommendation',
            remediation_guidance: 'Add a DSAR request form or dedicated email address to your privacy policy and contact page.',
            jurisdiction_scope: 'gdpr', is_resolved: false, created_at: now(),
        },
        {
            finding_id: id(), severity: 'info', rule_id: id(), rule_key: 'ssl_valid',
            title: 'SSL certificate is valid and properly configured',
            description: 'The storefront uses HTTPS with a valid TLS certificate. No mixed-content issues detected.',
            evidence_refs: [],
            remediation_type: 'recommendation',
            remediation_guidance: 'No action needed. Ensure the certificate is renewed before expiration.',
            jurisdiction_scope: 'global', is_resolved: true, created_at: now(),
        },
    ];
}

export function getDemoComplianceSummary(): ComplianceSummary {
    const findings = getDemoComplianceFindings();
    return {
        store_id: 'demo-store-id',
        scan_id: 'demo-scan-id',
        overall_score: 62,
        finding_counts: {
            critical: findings.filter(f => f.severity === 'critical').length,
            high: findings.filter(f => f.severity === 'high').length,
            medium: findings.filter(f => f.severity === 'medium').length,
            low: findings.filter(f => f.severity === 'low').length,
            info: findings.filter(f => f.severity === 'info').length,
        },
        top_findings: findings.filter(f => f.severity === 'critical' || f.severity === 'high'),
        category_scores: {
            privacy: 55,
            consent: 38,
            legal_documents: 72,
            contact_disclosure: 45,
            data_rights: 60,
        },
        last_scanned: now(),
    };
}

// ── Document Blueprint ────────────────────────────────────────
export function getDemoDocumentBlueprint(type: string = 'privacy_policy'): DocumentBlueprint {
    const blueprints: Record<string, DocumentBlueprint> = {
        privacy_policy: {
            document_type: 'privacy_policy',
            jurisdiction_pack: 'gdpr_ccpa',
            sections: [
                {
                    title: 'Information We Collect', status: 'complete',
                    clauses: [
                        { clause_key: 'pp_personal_info', title: 'Personal Information', text: 'We collect information you provide directly, including name, email, shipping address...', status: 'present', is_required: true, provenance: 'extracted_from_site' },
                        { clause_key: 'pp_auto_collect', title: 'Automatically Collected Information', text: 'We automatically collect device identifiers, IP addresses, and browsing behavior...', status: 'generated', is_required: true, provenance: 'generated_from_scripts' },
                        { clause_key: 'pp_cookies', title: 'Cookies & Tracking', text: '', status: 'weak', is_required: true, provenance: 'needs_review' },
                    ],
                },
                {
                    title: 'How We Use Your Information', status: 'partial',
                    clauses: [
                        { clause_key: 'pp_purpose_orders', title: 'Order Fulfillment', text: 'We use your information to process orders, send confirmations, and provide customer support...', status: 'present', is_required: true, provenance: 'template' },
                        { clause_key: 'pp_purpose_marketing', title: 'Marketing', text: '', status: 'missing', is_required: false, provenance: 'template' },
                    ],
                },
                {
                    title: 'Data Sharing & Third Parties', status: 'partial',
                    clauses: [
                        { clause_key: 'pp_third_party_analytics', title: 'Analytics Providers', text: 'We share data with Google Analytics and Hotjar for website analytics...', status: 'generated', is_required: true, provenance: 'generated_from_scripts' },
                        { clause_key: 'pp_third_party_payment', title: 'Payment Processors', text: '', status: 'missing', is_required: true, provenance: 'template' },
                    ],
                },
                {
                    title: 'Your Rights', status: 'missing',
                    clauses: [
                        { clause_key: 'pp_rights_gdpr', title: 'GDPR Rights', text: '', status: 'missing', is_required: true, provenance: 'template' },
                        { clause_key: 'pp_rights_ccpa', title: 'CCPA Rights', text: '', status: 'missing', is_required: true, provenance: 'template' },
                    ],
                },
                {
                    title: 'Data Retention', status: 'missing',
                    clauses: [
                        { clause_key: 'pp_retention', title: 'Retention Periods', text: '', status: 'missing', is_required: true, provenance: 'template' },
                    ],
                },
                {
                    title: 'Contact Information', status: 'complete',
                    clauses: [
                        { clause_key: 'pp_contact', title: 'Data Controller Contact', text: 'For privacy inquiries, contact us at privacy@demo-store.com', status: 'present', is_required: true, provenance: 'extracted_from_site' },
                    ],
                },
            ],
            placeholders: [
                { key: 'company_name', label: 'Company Legal Name', description: 'The registered legal entity name', required: true },
                { key: 'dpo_email', label: 'Data Protection Officer Email', description: 'Email for data protection inquiries', required: true },
                { key: 'retention_period', label: 'Data Retention Period', description: 'How long you retain customer data', required: true },
            ],
            required_inputs: [
                { key: 'sells_to_eu', label: 'Do you sell to EU customers?', type: 'boolean', answered: true },
                { key: 'sells_to_california', label: 'Do you sell to California residents?', type: 'boolean', answered: true },
                { key: 'uses_marketing_emails', label: 'Do you send marketing emails?', type: 'boolean', answered: false },
                { key: 'shares_data_advertisers', label: 'Do you share data with advertisers?', type: 'boolean', answered: false },
            ],
            warnings: [
                'Your Rights section is entirely missing — required for GDPR and CCPA compliance.',
                'Cookie tracking clause is weak and needs specific cookie descriptions.',
                'No data retention policy specified — EU requires explicit retention periods.',
            ],
            provenance: {
                'Information We Collect': { source: 'site_extraction + script_analysis', confidence: 0.85 },
                'How We Use Your Information': { source: 'template + partial_extraction', confidence: 0.65 },
                'Data Sharing & Third Parties': { source: 'script_analysis', confidence: 0.78 },
                'Your Rights': { source: 'template_only', confidence: 0.3 },
                'Data Retention': { source: 'template_only', confidence: 0.2 },
                'Contact Information': { source: 'site_extraction', confidence: 0.92 },
            },
        },
        terms_of_service: {
            document_type: 'terms_of_service',
            jurisdiction_pack: 'global',
            sections: [
                {
                    title: 'Acceptance of Terms', status: 'complete',
                    clauses: [
                        { clause_key: 'tos_acceptance', title: 'Agreement to Terms', text: 'By accessing and using this website, you agree to be bound by these Terms of Service...', status: 'present', is_required: true, provenance: 'template' },
                    ],
                },
                {
                    title: 'Use of Service', status: 'partial',
                    clauses: [
                        { clause_key: 'tos_permitted_use', title: 'Permitted Use', text: 'You may use our service for lawful purposes only...', status: 'present', is_required: true, provenance: 'template' },
                        { clause_key: 'tos_prohibited_use', title: 'Prohibited Activities', text: '', status: 'missing', is_required: true, provenance: 'template' },
                    ],
                },
                {
                    title: 'Dispute Resolution', status: 'missing',
                    clauses: [
                        { clause_key: 'tos_disputes', title: 'Governing Law', text: '', status: 'missing', is_required: true, provenance: 'template' },
                        { clause_key: 'tos_arbitration', title: 'Arbitration', text: '', status: 'missing', is_required: false, provenance: 'template' },
                    ],
                },
            ],
            placeholders: [
                { key: 'governing_jurisdiction', label: 'Governing Jurisdiction', description: 'Which state/country governs these terms', required: true },
            ],
            required_inputs: [
                { key: 'requires_arbitration', label: 'Do you require arbitration?', type: 'boolean', answered: false },
            ],
            warnings: ['Dispute resolution section is missing — strongly recommended for all jurisdictions.'],
            provenance: {},
        },
    };

    return blueprints[type] ?? blueprints['privacy_policy'];
}

// ── Consent Findings ──────────────────────────────────────────
export function getDemoConsentFindings(): ConsentFindingContract {
    const scripts: DetectedScript[] = [
        { id: id(), script_name: 'Google Analytics (GA4)', script_url: 'https://www.googletagmanager.com/gtag/js', category: 'analytics', vendor: 'Google', consent_required: true, is_first_party: false, pages_found: 12 },
        { id: id(), script_name: 'Facebook Pixel', script_url: 'https://connect.facebook.net/en_US/fbevents.js', category: 'advertising', vendor: 'Meta', consent_required: true, is_first_party: false, pages_found: 12 },
        { id: id(), script_name: 'Hotjar', script_url: 'https://static.hotjar.com/c/hotjar.js', category: 'analytics', vendor: 'Hotjar', consent_required: true, is_first_party: false, pages_found: 12 },
        { id: id(), script_name: 'Shopify Analytics', script_url: 'https://cdn.shopify.com/shopifycloud/web/assets/v1/analytics.js', category: 'analytics', vendor: 'Shopify', consent_required: false, is_first_party: true, pages_found: 12 },
        { id: id(), script_name: 'Klaviyo', script_url: 'https://static.klaviyo.com/onsite/js/klaviyo.js', category: 'marketing', vendor: 'Klaviyo', consent_required: true, is_first_party: false, pages_found: 8 },
        { id: id(), script_name: 'TikTok Pixel', script_url: 'https://analytics.tiktok.com/i18n/pixel/events.js', category: 'advertising', vendor: 'TikTok', consent_required: true, is_first_party: false, pages_found: 5 },
        { id: id(), script_name: 'jQuery', script_url: 'https://cdn.shopify.com/s/files/1/jquery.min.js', category: 'functional', vendor: 'jQuery Foundation', consent_required: false, is_first_party: false, pages_found: 12 },
    ];

    return {
        store_id: 'demo-store-id',
        scan_id: 'demo-scan-id',
        banner_detected: true,
        banner_provider: 'Shopify Cookie Banner (basic)',
        alignment: 'misconfigured',
        detected_categories: ['analytics', 'advertising', 'marketing', 'functional'],
        configured_categories: ['analytics', 'functional'],
        uncovered_categories: ['advertising', 'marketing'],
        scripts,
        recommendations: [
            { title: 'Block advertising scripts before consent', description: 'Facebook Pixel and TikTok Pixel are loading before consent is granted. These must be blocked until explicit opt-in under GDPR.', priority: 'critical' },
            { title: 'Add advertising category to consent banner', description: 'Your consent banner does not include an "Advertising" category, but advertising scripts are present.', priority: 'high' },
            { title: 'Add marketing category to consent banner', description: 'Klaviyo (marketing) is loading without being listed in your consent banner categories.', priority: 'high' },
            { title: 'Consider upgrading consent management', description: 'The basic Shopify cookie banner may not provide sufficient granularity for GDPR compliance. Consider a dedicated CMP like CookieYes or Osano.', priority: 'medium' },
        ],
    };
}

// ── Risk Scores ───────────────────────────────────────────────
export function getDemoRiskScore(): RiskScoreContract {
    return {
        store_id: 'demo-store-id',
        scan_id: 'demo-scan-id',
        overall_score: 62,
        category_scores: {
            privacy: 55,
            consent: 38,
            legal_documents: 72,
            contact_disclosure: 45,
            data_rights: 60,
        },
        finding_summary: { critical: 1, high: 2, medium: 2, low: 1, info: 1 },
        explanation: 'Your store has several compliance gaps that should be addressed. The most urgent issue is third-party scripts loading before consent. Your legal documents cover basic areas but have significant gaps in rights disclosure and data retention.',
        evidence_refs: demoEvidence,
        scored_at: now(),
    };
}

// ── Crawl Summary ─────────────────────────────────────────────
export function getDemoCrawlSummary(): CrawlSummary {
    const pages = [
        { id: id(), url: 'https://demo-store.com/', page_type: 'homepage', template_cluster: 'main', title: 'Demo Store — Home', has_forms: false, has_policy_links: true },
        { id: id(), url: 'https://demo-store.com/collections', page_type: 'collection', template_cluster: 'catalog', title: 'All Collections', has_forms: false, has_policy_links: false },
        { id: id(), url: 'https://demo-store.com/collections/new-arrivals', page_type: 'collection', template_cluster: 'catalog', title: 'New Arrivals', has_forms: false, has_policy_links: false },
        { id: id(), url: 'https://demo-store.com/products/widget-pro', page_type: 'product', template_cluster: 'product', title: 'Widget Pro', has_forms: true, has_policy_links: false },
        { id: id(), url: 'https://demo-store.com/products/widget-lite', page_type: 'product', template_cluster: 'product', title: 'Widget Lite', has_forms: true, has_policy_links: false },
        { id: id(), url: 'https://demo-store.com/products/widget-max', page_type: 'product', template_cluster: 'product', title: 'Widget Max', has_forms: true, has_policy_links: false },
        { id: id(), url: 'https://demo-store.com/privacy-policy', page_type: 'policy', template_cluster: 'legal', title: 'Privacy Policy', has_forms: false, has_policy_links: false },
        { id: id(), url: 'https://demo-store.com/terms', page_type: 'policy', template_cluster: 'legal', title: 'Terms of Service', has_forms: false, has_policy_links: false },
        { id: id(), url: 'https://demo-store.com/refund-policy', page_type: 'policy', template_cluster: 'legal', title: 'Refund Policy', has_forms: false, has_policy_links: false },
        { id: id(), url: 'https://demo-store.com/contact', page_type: 'contact', template_cluster: 'info', title: 'Contact Us', has_forms: true, has_policy_links: false },
        { id: id(), url: 'https://demo-store.com/about', page_type: 'other', template_cluster: 'info', title: 'About Us', has_forms: false, has_policy_links: false },
        { id: id(), url: 'https://demo-store.com/blog', page_type: 'blog', template_cluster: 'blog', title: 'Blog', has_forms: false, has_policy_links: false },
    ];

    return {
        scan_id: 'demo-scan-id',
        total_pages: pages.length,
        page_types: { homepage: 1, collection: 2, product: 3, policy: 3, contact: 1, blog: 1, other: 1 },
        template_clusters: ['main', 'catalog', 'product', 'legal', 'info', 'blog'],
        policy_pages: pages.filter(p => p.page_type === 'policy'),
        pages,
    };
}

// ── Privacy Request Demo Data ─────────────────────────────────
export interface DemoPrivacyRequest {
    id: string;
    type: 'access' | 'deletion' | 'correction' | 'opt_out' | 'portability';
    requester_email: string;
    status: 'new' | 'under_review' | 'in_progress' | 'completed' | 'rejected';
    description: string;
    created_at: string;
    updated_at: string;
    activity: { action: string; timestamp: string; user: string }[];
}

export function getDemoPrivacyRequests(): DemoPrivacyRequest[] {
    return [
        {
            id: id(), type: 'deletion', requester_email: 'customer.a@example.com',
            status: 'in_progress', description: 'Please delete all my account data including order history.',
            created_at: '2026-03-05T10:30:00Z', updated_at: '2026-03-07T14:00:00Z',
            activity: [
                { action: 'Request submitted', timestamp: '2026-03-05T10:30:00Z', user: 'customer.a@example.com' },
                { action: 'Assigned to privacy team', timestamp: '2026-03-05T11:00:00Z', user: 'admin@demo-store.com' },
                { action: 'Identity verification sent', timestamp: '2026-03-06T09:00:00Z', user: 'admin@demo-store.com' },
                { action: 'Identity verified', timestamp: '2026-03-07T14:00:00Z', user: 'admin@demo-store.com' },
            ],
        },
        {
            id: id(), type: 'access', requester_email: 'customer.b@example.com',
            status: 'new', description: 'I would like to know what personal data you have about me.',
            created_at: '2026-03-08T08:15:00Z', updated_at: '2026-03-08T08:15:00Z',
            activity: [
                { action: 'Request submitted', timestamp: '2026-03-08T08:15:00Z', user: 'customer.b@example.com' },
            ],
        },
        {
            id: id(), type: 'opt_out', requester_email: 'customer.c@example.com',
            status: 'completed', description: 'Please opt me out of all marketing communications.',
            created_at: '2026-03-01T16:45:00Z', updated_at: '2026-03-02T10:00:00Z',
            activity: [
                { action: 'Request submitted', timestamp: '2026-03-01T16:45:00Z', user: 'customer.c@example.com' },
                { action: 'Marketing preferences updated', timestamp: '2026-03-02T09:30:00Z', user: 'admin@demo-store.com' },
                { action: 'Request completed', timestamp: '2026-03-02T10:00:00Z', user: 'admin@demo-store.com' },
            ],
        },
        {
            id: id(), type: 'correction', requester_email: 'customer.d@example.com',
            status: 'under_review', description: 'My shipping address is incorrect in your system. Please update it.',
            created_at: '2026-03-07T12:00:00Z', updated_at: '2026-03-08T09:00:00Z',
            activity: [
                { action: 'Request submitted', timestamp: '2026-03-07T12:00:00Z', user: 'customer.d@example.com' },
                { action: 'Under review by support team', timestamp: '2026-03-08T09:00:00Z', user: 'admin@demo-store.com' },
            ],
        },
    ];
}

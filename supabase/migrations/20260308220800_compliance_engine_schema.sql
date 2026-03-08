
-- ============================================================
-- Advanced Compliance Engine Schema
-- ============================================================

-- Enums
CREATE TYPE public.finding_severity AS ENUM ('critical', 'high', 'medium', 'low', 'info');
CREATE TYPE public.remediation_type AS ENUM ('automated', 'manual', 'recommendation');
CREATE TYPE public.consent_alignment AS ENUM ('aligned', 'misconfigured', 'missing', 'unknown');
CREATE TYPE public.blueprint_status AS ENUM ('pending_inputs', 'ready', 'generated', 'error');

-- ============================================================
-- Evidence Items
-- Central evidence store referenced by findings, risk scores, etc.
-- ============================================================
CREATE TABLE public.evidence_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  scan_id UUID REFERENCES public.website_scans(id) ON DELETE SET NULL,
  source_url TEXT,
  page_title TEXT,
  excerpt TEXT,
  screenshot_url TEXT,
  metadata JSONB DEFAULT '{}',
  captured_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.evidence_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members can view evidence" ON public.evidence_items
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM stores s WHERE s.id = evidence_items.store_id AND is_workspace_member(auth.uid(), s.workspace_id)));
CREATE POLICY "Editors+ can manage evidence" ON public.evidence_items
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM stores s WHERE s.id = evidence_items.store_id AND get_workspace_role(auth.uid(), s.workspace_id) = ANY (ARRAY['owner'::app_role, 'admin'::app_role, 'editor'::app_role])));

-- ============================================================
-- Crawl Pages
-- Page inventory produced by crawl service
-- ============================================================
CREATE TABLE public.crawl_pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_id UUID NOT NULL REFERENCES public.website_scans(id) ON DELETE CASCADE,
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  page_type TEXT, -- e.g. 'homepage', 'product', 'policy', 'contact', 'collection', 'blog', 'other'
  template_cluster TEXT,
  title TEXT,
  meta_description TEXT,
  has_forms BOOLEAN DEFAULT false,
  has_policy_links BOOLEAN DEFAULT false,
  content_hash TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.crawl_pages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members can view crawl pages" ON public.crawl_pages
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM stores s WHERE s.id = crawl_pages.store_id AND is_workspace_member(auth.uid(), s.workspace_id)));
CREATE POLICY "Editors+ can manage crawl pages" ON public.crawl_pages
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM stores s WHERE s.id = crawl_pages.store_id AND get_workspace_role(auth.uid(), s.workspace_id) = ANY (ARRAY['owner'::app_role, 'admin'::app_role, 'editor'::app_role])));

-- ============================================================
-- Script Detections
-- Detected analytics/marketing/tracking scripts per page
-- ============================================================
CREATE TABLE public.script_detections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_id UUID NOT NULL REFERENCES public.website_scans(id) ON DELETE CASCADE,
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  crawl_page_id UUID REFERENCES public.crawl_pages(id) ON DELETE SET NULL,
  script_name TEXT NOT NULL,
  script_url TEXT,
  category TEXT NOT NULL, -- 'analytics', 'marketing', 'functional', 'social', 'advertising', 'unknown'
  vendor TEXT,
  consent_required BOOLEAN DEFAULT true,
  is_first_party BOOLEAN DEFAULT false,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.script_detections ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members can view script detections" ON public.script_detections
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM stores s WHERE s.id = script_detections.store_id AND is_workspace_member(auth.uid(), s.workspace_id)));
CREATE POLICY "Editors+ can manage script detections" ON public.script_detections
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM stores s WHERE s.id = script_detections.store_id AND get_workspace_role(auth.uid(), s.workspace_id) = ANY (ARRAY['owner'::app_role, 'admin'::app_role, 'editor'::app_role])));

-- ============================================================
-- Compliance Rules
-- Configurable rule definitions with jurisdiction packs
-- ============================================================
CREATE TABLE public.compliance_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rule_key TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT,
  severity finding_severity NOT NULL DEFAULT 'medium',
  category TEXT NOT NULL, -- 'privacy_basics', 'cookie_disclosure', 'dsar', 'contact_disclosure', 'policy_freshness', 'platform_specific'
  jurisdiction TEXT DEFAULT 'global', -- 'global', 'gdpr', 'ccpa', 'lgpd', 'pipeda', etc.
  pack TEXT DEFAULT 'core', -- 'core', 'ecommerce', 'saas', 'healthcare'
  rule_type TEXT NOT NULL DEFAULT 'hard', -- 'hard', 'soft', 'info'
  is_active BOOLEAN NOT NULL DEFAULT true,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.compliance_rules ENABLE ROW LEVEL SECURITY;
-- Rules are global, readable by all authenticated users
CREATE POLICY "Authenticated users can view rules" ON public.compliance_rules
  FOR SELECT TO authenticated USING (true);
CREATE TRIGGER update_compliance_rules_updated_at
  BEFORE UPDATE ON public.compliance_rules
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================================
-- Compliance Findings
-- Findings produced by evaluating rules against a scan
-- ============================================================
CREATE TABLE public.compliance_findings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  scan_id UUID REFERENCES public.website_scans(id) ON DELETE SET NULL,
  rule_id UUID REFERENCES public.compliance_rules(id) ON DELETE SET NULL,
  severity finding_severity NOT NULL DEFAULT 'medium',
  title TEXT NOT NULL,
  description TEXT,
  evidence_refs UUID[] DEFAULT '{}', -- references to evidence_items
  remediation_type remediation_type DEFAULT 'recommendation',
  remediation_guidance TEXT,
  jurisdiction_scope TEXT DEFAULT 'global',
  is_resolved BOOLEAN NOT NULL DEFAULT false,
  resolved_at TIMESTAMPTZ,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.compliance_findings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members can view findings" ON public.compliance_findings
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM stores s WHERE s.id = compliance_findings.store_id AND is_workspace_member(auth.uid(), s.workspace_id)));
CREATE POLICY "Editors+ can manage findings" ON public.compliance_findings
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM stores s WHERE s.id = compliance_findings.store_id AND get_workspace_role(auth.uid(), s.workspace_id) = ANY (ARRAY['owner'::app_role, 'admin'::app_role, 'editor'::app_role])));
CREATE TRIGGER update_compliance_findings_updated_at
  BEFORE UPDATE ON public.compliance_findings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================================
-- Consent Findings
-- Consent-specific analysis (scripts vs. banner alignment)
-- ============================================================
CREATE TABLE public.consent_findings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  scan_id UUID REFERENCES public.website_scans(id) ON DELETE SET NULL,
  banner_detected BOOLEAN DEFAULT false,
  banner_provider TEXT,
  banner_config_url TEXT,
  alignment consent_alignment NOT NULL DEFAULT 'unknown',
  detected_categories TEXT[] DEFAULT '{}',
  configured_categories TEXT[] DEFAULT '{}',
  uncovered_categories TEXT[] DEFAULT '{}',
  recommendations JSONB DEFAULT '[]',
  evidence_refs UUID[] DEFAULT '{}',
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.consent_findings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members can view consent findings" ON public.consent_findings
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM stores s WHERE s.id = consent_findings.store_id AND is_workspace_member(auth.uid(), s.workspace_id)));
CREATE POLICY "Editors+ can manage consent findings" ON public.consent_findings
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM stores s WHERE s.id = consent_findings.store_id AND get_workspace_role(auth.uid(), s.workspace_id) = ANY (ARRAY['owner'::app_role, 'admin'::app_role, 'editor'::app_role])));
CREATE TRIGGER update_consent_findings_updated_at
  BEFORE UPDATE ON public.consent_findings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================================
-- Legal Documents
-- Detected existing legal documents on the site
-- ============================================================
CREATE TABLE public.legal_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  scan_id UUID REFERENCES public.website_scans(id) ON DELETE SET NULL,
  document_type TEXT NOT NULL, -- 'privacy_policy', 'terms_of_service', 'refund_policy', 'shipping_policy', 'cookie_policy'
  source_url TEXT,
  detected_title TEXT,
  sections JSONB DEFAULT '[]', -- [{name, content_preview, clause_count}]
  clause_map JSONB DEFAULT '{}',
  missing_clause_flags TEXT[] DEFAULT '{}',
  contradictory_flags TEXT[] DEFAULT '{}',
  consistency_issues TEXT[] DEFAULT '{}',
  last_modified_estimate TIMESTAMPTZ,
  confidence FLOAT DEFAULT 0,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.legal_documents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members can view legal documents" ON public.legal_documents
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM stores s WHERE s.id = legal_documents.store_id AND is_workspace_member(auth.uid(), s.workspace_id)));
CREATE POLICY "Editors+ can manage legal documents" ON public.legal_documents
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM stores s WHERE s.id = legal_documents.store_id AND get_workspace_role(auth.uid(), s.workspace_id) = ANY (ARRAY['owner'::app_role, 'admin'::app_role, 'editor'::app_role])));
CREATE TRIGGER update_legal_documents_updated_at
  BEFORE UPDATE ON public.legal_documents
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================================
-- Document Blueprints
-- Generated document structures from site facts + questionnaire
-- ============================================================
CREATE TABLE public.document_blueprints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  document_type TEXT NOT NULL,
  jurisdiction_pack TEXT DEFAULT 'global',
  status blueprint_status NOT NULL DEFAULT 'pending_inputs',
  sections JSONB DEFAULT '[]', -- [{title, clauses[], status}]
  placeholders JSONB DEFAULT '[]', -- [{key, label, description, required}]
  required_inputs JSONB DEFAULT '[]',
  warnings TEXT[] DEFAULT '{}',
  provenance JSONB DEFAULT '{}', -- {section_key: {source, confidence}}
  generated_content TEXT, -- final rendered document text
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.document_blueprints ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members can view blueprints" ON public.document_blueprints
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM stores s WHERE s.id = document_blueprints.store_id AND is_workspace_member(auth.uid(), s.workspace_id)));
CREATE POLICY "Editors+ can manage blueprints" ON public.document_blueprints
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM stores s WHERE s.id = document_blueprints.store_id AND get_workspace_role(auth.uid(), s.workspace_id) = ANY (ARRAY['owner'::app_role, 'admin'::app_role, 'editor'::app_role])));
CREATE TRIGGER update_document_blueprints_updated_at
  BEFORE UPDATE ON public.document_blueprints
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================================
-- Document Clauses
-- Clause library items for supported document types
-- ============================================================
CREATE TABLE public.document_clauses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clause_key TEXT NOT NULL UNIQUE,
  document_type TEXT NOT NULL,
  section_name TEXT NOT NULL,
  title TEXT NOT NULL,
  default_text TEXT,
  jurisdiction TEXT DEFAULT 'global',
  is_required BOOLEAN DEFAULT false,
  sort_order INT DEFAULT 0,
  provenance TEXT, -- e.g. 'template', 'extracted', 'llm_generated'
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.document_clauses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated users can view clauses" ON public.document_clauses
  FOR SELECT TO authenticated USING (true);
CREATE TRIGGER update_document_clauses_updated_at
  BEFORE UPDATE ON public.document_clauses
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================================
-- Risk Scores
-- Per-scan risk scoring with category breakdown
-- ============================================================
CREATE TABLE public.risk_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  scan_id UUID REFERENCES public.website_scans(id) ON DELETE SET NULL,
  overall_score INT NOT NULL DEFAULT 0, -- 0-100
  category_scores JSONB DEFAULT '{}', -- {privacy: 72, consent: 45, legal_docs: 88, ...}
  finding_summary JSONB DEFAULT '{}', -- {critical: 1, high: 3, medium: 5, low: 2, info: 4}
  evidence_refs UUID[] DEFAULT '{}',
  explanation TEXT,
  metadata JSONB DEFAULT '{}',
  scored_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.risk_scores ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members can view risk scores" ON public.risk_scores
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM stores s WHERE s.id = risk_scores.store_id AND is_workspace_member(auth.uid(), s.workspace_id)));
CREATE POLICY "Editors+ can manage risk scores" ON public.risk_scores
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM stores s WHERE s.id = risk_scores.store_id AND get_workspace_role(auth.uid(), s.workspace_id) = ANY (ARRAY['owner'::app_role, 'admin'::app_role, 'editor'::app_role])));

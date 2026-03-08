
-- Create enums
CREATE TYPE public.app_role AS ENUM ('owner', 'admin', 'editor', 'viewer', 'support');
CREATE TYPE public.store_status AS ENUM ('pending', 'connected', 'disconnected', 'error');
CREATE TYPE public.scan_status AS ENUM ('pending', 'crawling', 'processing', 'completed', 'failed');
CREATE TYPE public.document_status AS ENUM ('draft', 'approved', 'published', 'archived');
CREATE TYPE public.request_status AS ENUM ('new', 'under_review', 'awaiting_verification', 'in_progress', 'completed', 'rejected');
CREATE TYPE public.request_type AS ENUM ('access', 'deletion', 'correction', 'opt_out', 'portability');

-- Timestamp update function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Profiles
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Workspaces
CREATE TABLE public.workspaces (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.workspaces ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER update_workspaces_updated_at BEFORE UPDATE ON public.workspaces FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Workspace members
CREATE TABLE public.workspace_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL DEFAULT 'viewer',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(workspace_id, user_id)
);
ALTER TABLE public.workspace_members ENABLE ROW LEVEL SECURITY;

-- Security definer function for workspace membership check
CREATE OR REPLACE FUNCTION public.is_workspace_member(_user_id UUID, _workspace_id UUID)
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.workspace_members
    WHERE user_id = _user_id AND workspace_id = _workspace_id
  )
$$;

CREATE OR REPLACE FUNCTION public.get_workspace_role(_user_id UUID, _workspace_id UUID)
RETURNS app_role
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT role FROM public.workspace_members
  WHERE user_id = _user_id AND workspace_id = _workspace_id
  LIMIT 1
$$;

-- Workspace RLS policies
CREATE POLICY "Members can view workspace" ON public.workspaces FOR SELECT USING (public.is_workspace_member(auth.uid(), id));
CREATE POLICY "Users can create workspaces" ON public.workspaces FOR INSERT WITH CHECK (auth.uid() = created_by);
CREATE POLICY "Owners can update workspace" ON public.workspaces FOR UPDATE USING (public.get_workspace_role(auth.uid(), id) = 'owner');

-- Workspace member RLS policies
CREATE POLICY "Members can view other members" ON public.workspace_members FOR SELECT USING (public.is_workspace_member(auth.uid(), workspace_id));
CREATE POLICY "Owners/admins can manage members" ON public.workspace_members FOR INSERT WITH CHECK (
  public.get_workspace_role(auth.uid(), workspace_id) IN ('owner', 'admin')
);
CREATE POLICY "Users can insert themselves as owner" ON public.workspace_members FOR INSERT WITH CHECK (auth.uid() = user_id AND role = 'owner');

-- Stores
CREATE TABLE public.stores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  store_name TEXT NOT NULL,
  storefront_url TEXT,
  shopify_store_id TEXT,
  contact_email TEXT,
  support_email TEXT,
  business_address TEXT,
  business_type TEXT,
  countries_served TEXT[] DEFAULT '{}',
  status store_status NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.stores ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members can view stores" ON public.stores FOR SELECT USING (public.is_workspace_member(auth.uid(), workspace_id));
CREATE POLICY "Editors+ can create stores" ON public.stores FOR INSERT WITH CHECK (
  public.get_workspace_role(auth.uid(), workspace_id) IN ('owner', 'admin', 'editor')
);
CREATE POLICY "Editors+ can update stores" ON public.stores FOR UPDATE USING (
  public.get_workspace_role(auth.uid(), workspace_id) IN ('owner', 'admin', 'editor')
);
CREATE TRIGGER update_stores_updated_at BEFORE UPDATE ON public.stores FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Website scans
CREATE TABLE public.website_scans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  source_url TEXT NOT NULL,
  status scan_status NOT NULL DEFAULT 'pending',
  crawl_provider TEXT DEFAULT 'firecrawl',
  raw_summary_json JSONB,
  extracted_entities_json JSONB,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.website_scans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members can view scans" ON public.website_scans FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.stores s WHERE s.id = store_id AND public.is_workspace_member(auth.uid(), s.workspace_id))
);
CREATE POLICY "Editors+ can create scans" ON public.website_scans FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.stores s WHERE s.id = store_id AND public.get_workspace_role(auth.uid(), s.workspace_id) IN ('owner', 'admin', 'editor'))
);
CREATE POLICY "Editors+ can update scans" ON public.website_scans FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.stores s WHERE s.id = store_id AND public.get_workspace_role(auth.uid(), s.workspace_id) IN ('owner', 'admin', 'editor'))
);

-- Brand profiles
CREATE TABLE public.brand_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  brand_name TEXT,
  tone_profile TEXT,
  logo_url TEXT,
  primary_colors_json JSONB DEFAULT '[]',
  typography_json JSONB DEFAULT '{}',
  spacing_json JSONB DEFAULT '{}',
  component_style_json JSONB DEFAULT '{}',
  content_layout_json JSONB DEFAULT '{}',
  source_confidence_json JSONB DEFAULT '{}',
  is_approved BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.brand_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members can view brand profiles" ON public.brand_profiles FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.stores s WHERE s.id = store_id AND public.is_workspace_member(auth.uid(), s.workspace_id))
);
CREATE POLICY "Editors+ can manage brand profiles" ON public.brand_profiles FOR ALL USING (
  EXISTS (SELECT 1 FROM public.stores s WHERE s.id = store_id AND public.get_workspace_role(auth.uid(), s.workspace_id) IN ('owner', 'admin', 'editor'))
);
CREATE TRIGGER update_brand_profiles_updated_at BEFORE UPDATE ON public.brand_profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Audit events
CREATE TABLE public.audit_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT,
  entity_id UUID,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.audit_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members can view audit events" ON public.audit_events FOR SELECT USING (public.is_workspace_member(auth.uid(), workspace_id));
CREATE POLICY "System can insert audit events" ON public.audit_events FOR INSERT WITH CHECK (public.is_workspace_member(auth.uid(), workspace_id));

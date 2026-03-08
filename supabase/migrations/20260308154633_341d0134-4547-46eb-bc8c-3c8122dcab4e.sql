
-- Fix workspaces: make policies permissive
DROP POLICY IF EXISTS "Members can view workspace" ON public.workspaces;
DROP POLICY IF EXISTS "Owners can update workspace" ON public.workspaces;
DROP POLICY IF EXISTS "Users can create workspaces" ON public.workspaces;
DROP POLICY IF EXISTS "Creators can view own workspace" ON public.workspaces;

CREATE POLICY "Members can view workspace" ON public.workspaces FOR SELECT TO authenticated USING (is_workspace_member(auth.uid(), id));
CREATE POLICY "Creators can view own workspace" ON public.workspaces FOR SELECT TO authenticated USING (auth.uid() = created_by);
CREATE POLICY "Owners can update workspace" ON public.workspaces FOR UPDATE TO authenticated USING (get_workspace_role(auth.uid(), id) = 'owner'::app_role);
CREATE POLICY "Users can create workspaces" ON public.workspaces FOR INSERT TO authenticated WITH CHECK (auth.uid() = created_by);

-- Fix workspace_members: make SELECT permissive
DROP POLICY IF EXISTS "Members can view other members" ON public.workspace_members;
CREATE POLICY "Members can view other members" ON public.workspace_members FOR SELECT TO authenticated USING (is_workspace_member(auth.uid(), workspace_id));

-- Fix stores
DROP POLICY IF EXISTS "Members can view stores" ON public.stores;
DROP POLICY IF EXISTS "Editors+ can create stores" ON public.stores;
DROP POLICY IF EXISTS "Editors+ can update stores" ON public.stores;
CREATE POLICY "Members can view stores" ON public.stores FOR SELECT TO authenticated USING (is_workspace_member(auth.uid(), workspace_id));
CREATE POLICY "Editors+ can create stores" ON public.stores FOR INSERT TO authenticated WITH CHECK (get_workspace_role(auth.uid(), workspace_id) = ANY (ARRAY['owner'::app_role, 'admin'::app_role, 'editor'::app_role]));
CREATE POLICY "Editors+ can update stores" ON public.stores FOR UPDATE TO authenticated USING (get_workspace_role(auth.uid(), workspace_id) = ANY (ARRAY['owner'::app_role, 'admin'::app_role, 'editor'::app_role]));

-- Fix website_scans
DROP POLICY IF EXISTS "Members can view scans" ON public.website_scans;
DROP POLICY IF EXISTS "Editors+ can create scans" ON public.website_scans;
DROP POLICY IF EXISTS "Editors+ can update scans" ON public.website_scans;
CREATE POLICY "Members can view scans" ON public.website_scans FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM stores s WHERE s.id = website_scans.store_id AND is_workspace_member(auth.uid(), s.workspace_id)));
CREATE POLICY "Editors+ can create scans" ON public.website_scans FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM stores s WHERE s.id = website_scans.store_id AND get_workspace_role(auth.uid(), s.workspace_id) = ANY (ARRAY['owner'::app_role, 'admin'::app_role, 'editor'::app_role])));
CREATE POLICY "Editors+ can update scans" ON public.website_scans FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM stores s WHERE s.id = website_scans.store_id AND get_workspace_role(auth.uid(), s.workspace_id) = ANY (ARRAY['owner'::app_role, 'admin'::app_role, 'editor'::app_role])));

-- Fix brand_profiles
DROP POLICY IF EXISTS "Members can view brand profiles" ON public.brand_profiles;
DROP POLICY IF EXISTS "Editors+ can manage brand profiles" ON public.brand_profiles;
CREATE POLICY "Members can view brand profiles" ON public.brand_profiles FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM stores s WHERE s.id = brand_profiles.store_id AND is_workspace_member(auth.uid(), s.workspace_id)));
CREATE POLICY "Editors+ can manage brand profiles" ON public.brand_profiles FOR ALL TO authenticated USING (EXISTS (SELECT 1 FROM stores s WHERE s.id = brand_profiles.store_id AND get_workspace_role(auth.uid(), s.workspace_id) = ANY (ARRAY['owner'::app_role, 'admin'::app_role, 'editor'::app_role])));

-- Fix audit_events
DROP POLICY IF EXISTS "Members can view audit events" ON public.audit_events;
DROP POLICY IF EXISTS "System can insert audit events" ON public.audit_events;
CREATE POLICY "Members can view audit events" ON public.audit_events FOR SELECT TO authenticated USING (is_workspace_member(auth.uid(), workspace_id));
CREATE POLICY "System can insert audit events" ON public.audit_events FOR INSERT TO authenticated WITH CHECK (is_workspace_member(auth.uid(), workspace_id));

-- Fix profiles
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = user_id);

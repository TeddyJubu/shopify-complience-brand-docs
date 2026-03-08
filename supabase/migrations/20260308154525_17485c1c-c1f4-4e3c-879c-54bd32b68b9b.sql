
-- Drop the two restrictive INSERT policies on workspace_members
DROP POLICY IF EXISTS "Users can insert themselves as owner" ON public.workspace_members;
DROP POLICY IF EXISTS "Owners/admins can manage members" ON public.workspace_members;

-- Recreate as PERMISSIVE so either one passing is sufficient
CREATE POLICY "Users can insert themselves as owner"
ON public.workspace_members
FOR INSERT
TO authenticated
WITH CHECK ((auth.uid() = user_id) AND (role = 'owner'::app_role));

CREATE POLICY "Owners/admins can manage members"
ON public.workspace_members
FOR INSERT
TO authenticated
WITH CHECK (get_workspace_role(auth.uid(), workspace_id) = ANY (ARRAY['owner'::app_role, 'admin'::app_role]));


-- Allow creators to see their workspace immediately after creation
CREATE POLICY "Creators can view own workspace"
ON public.workspaces
FOR SELECT
TO authenticated
USING (auth.uid() = created_by);

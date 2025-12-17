-- Allow any authenticated family member to update any profile
-- This is safe because this is a single-family, invite-only app
CREATE POLICY "Family members can update any profile" 
ON public.profiles 
FOR UPDATE 
USING (auth.uid() IS NOT NULL)
WITH CHECK (auth.uid() IS NOT NULL);
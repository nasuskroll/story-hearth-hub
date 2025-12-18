-- Drop the problematic policy that exposes invitations to unauthenticated users
DROP POLICY IF EXISTS "Anyone can check invitation by code" ON public.invitations;

-- Create a security definer function that only returns true/false
-- This prevents exposing invitation data while still allowing validation
CREATE OR REPLACE FUNCTION public.check_invitation_valid(p_invite_code text, p_email text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.invitations
    WHERE invite_code = p_invite_code
      AND email = p_email
      AND used_at IS NULL
  )
$$;
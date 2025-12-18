-- Update the check_invitation_valid function to handle whitespace and case-insensitivity
CREATE OR REPLACE FUNCTION public.check_invitation_valid(p_invite_code text, p_email text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.invitations
    WHERE invite_code = TRIM(p_invite_code)
      AND LOWER(email) = LOWER(TRIM(p_email))
      AND used_at IS NULL
  )
$$;
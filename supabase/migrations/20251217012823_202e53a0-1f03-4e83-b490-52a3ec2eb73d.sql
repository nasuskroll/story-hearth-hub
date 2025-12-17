-- Add gender column to invitations table
ALTER TABLE public.invitations ADD COLUMN gender text;

-- Update handle_new_user trigger to copy gender from invitation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  invitation_record public.invitations%ROWTYPE;
BEGIN
  -- Find the invitation for this email
  SELECT * INTO invitation_record 
  FROM public.invitations 
  WHERE email = NEW.email AND used_at IS NULL
  LIMIT 1;
  
  IF invitation_record.id IS NOT NULL THEN
    -- Create profile from invitation (now including gender)
    INSERT INTO public.profiles (user_id, name, relationship, gender)
    VALUES (NEW.id, invitation_record.name, invitation_record.relationship, invitation_record.gender);
    
    -- Mark invitation as used
    UPDATE public.invitations 
    SET used_at = now() 
    WHERE id = invitation_record.id;
  END IF;
  
  RETURN NEW;
END;
$$;
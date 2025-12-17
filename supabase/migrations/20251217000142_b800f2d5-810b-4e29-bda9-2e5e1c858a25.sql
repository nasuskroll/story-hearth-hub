-- Create family_relationships table to store graph edges for family tree
CREATE TABLE public.family_relationships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  person_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  related_to_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  relationship_type TEXT NOT NULL CHECK (relationship_type IN ('parent', 'child', 'spouse')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  UNIQUE(person_id, related_to_id),
  CONSTRAINT no_self_relationship CHECK (person_id != related_to_id)
);

-- Enable RLS
ALTER TABLE public.family_relationships ENABLE ROW LEVEL SECURITY;

-- All authenticated family members can view relationships (needed for tree calculation)
CREATE POLICY "Authenticated users can view all relationships"
ON public.family_relationships
FOR SELECT
TO authenticated
USING (true);

-- Authenticated users can create relationships
CREATE POLICY "Authenticated users can create relationships"
ON public.family_relationships
FOR INSERT
TO authenticated
WITH CHECK (true);

-- Users can delete relationships they created
CREATE POLICY "Users can delete relationships they created"
ON public.family_relationships
FOR DELETE
TO authenticated
USING (
  created_by IN (
    SELECT id FROM public.profiles WHERE user_id = auth.uid()
  )
);

-- Create index for efficient lookups
CREATE INDEX idx_family_relationships_person ON public.family_relationships(person_id);
CREATE INDEX idx_family_relationships_related_to ON public.family_relationships(related_to_id);
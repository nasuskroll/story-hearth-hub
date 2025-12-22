-- Drop the old restrictive check constraint
ALTER TABLE public.family_relationships 
DROP CONSTRAINT IF EXISTS family_relationships_relationship_type_check;

-- Add new constraint with all relationship types
ALTER TABLE public.family_relationships 
ADD CONSTRAINT family_relationships_relationship_type_check 
CHECK (relationship_type IN (
  'parent', 
  'child', 
  'spouse', 
  'sibling', 
  'cousin', 
  'aunt_uncle', 
  'niece_nephew', 
  'grandparent', 
  'grandchild'
));
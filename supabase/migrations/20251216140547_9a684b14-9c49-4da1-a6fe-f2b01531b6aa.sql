-- Create custom_prompts table for user-generated prompts
CREATE TABLE public.custom_prompts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  theme_id TEXT NOT NULL,
  question TEXT NOT NULL,
  created_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.custom_prompts ENABLE ROW LEVEL SECURITY;

-- All authenticated users can view custom prompts
CREATE POLICY "Authenticated users can view custom prompts"
ON public.custom_prompts
FOR SELECT
USING (true);

-- Authenticated users can create custom prompts (must be their profile)
CREATE POLICY "Users can create custom prompts"
ON public.custom_prompts
FOR INSERT
WITH CHECK (created_by IN (
  SELECT id FROM public.profiles WHERE user_id = auth.uid()
));

-- Users can delete their own custom prompts
CREATE POLICY "Users can delete own custom prompts"
ON public.custom_prompts
FOR DELETE
USING (created_by IN (
  SELECT id FROM public.profiles WHERE user_id = auth.uid()
));
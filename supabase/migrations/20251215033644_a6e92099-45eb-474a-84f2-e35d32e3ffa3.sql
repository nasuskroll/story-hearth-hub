-- Create responses table for storing text and audio responses
CREATE TABLE public.responses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  prompt_id TEXT NOT NULL,
  author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content TEXT,
  type TEXT NOT NULL DEFAULT 'text' CHECK (type IN ('text', 'audio')),
  audio_url TEXT,
  parent_id UUID REFERENCES public.responses(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.responses ENABLE ROW LEVEL SECURITY;

-- RLS policies - family members can view all responses
CREATE POLICY "Authenticated users can view all responses"
ON public.responses
FOR SELECT
TO authenticated
USING (true);

-- Users can create responses (linked to their profile)
CREATE POLICY "Users can create responses"
ON public.responses
FOR INSERT
TO authenticated
WITH CHECK (
  author_id IN (SELECT id FROM public.profiles WHERE user_id = auth.uid())
);

-- Users can update their own responses
CREATE POLICY "Users can update own responses"
ON public.responses
FOR UPDATE
TO authenticated
USING (
  author_id IN (SELECT id FROM public.profiles WHERE user_id = auth.uid())
);

-- Users can delete their own responses
CREATE POLICY "Users can delete own responses"
ON public.responses
FOR DELETE
TO authenticated
USING (
  author_id IN (SELECT id FROM public.profiles WHERE user_id = auth.uid())
);

-- Trigger for updated_at
CREATE TRIGGER update_responses_updated_at
BEFORE UPDATE ON public.responses
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create storage bucket for voice recordings
INSERT INTO storage.buckets (id, name, public)
VALUES ('voice-recordings', 'voice-recordings', true);

-- Storage policies for voice recordings
CREATE POLICY "Authenticated users can view voice recordings"
ON storage.objects
FOR SELECT
TO authenticated
USING (bucket_id = 'voice-recordings');

CREATE POLICY "Authenticated users can upload voice recordings"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'voice-recordings');

CREATE POLICY "Users can update their own recordings"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'voice-recordings' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their own recordings"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'voice-recordings' AND auth.uid()::text = (storage.foldername(name))[1]);
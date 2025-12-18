-- Add media_urls column to responses table
ALTER TABLE public.responses 
ADD COLUMN media_urls JSONB DEFAULT '[]'::jsonb;

-- Create story-media storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('story-media', 'story-media', true);

-- RLS policy: Authenticated users can upload media
CREATE POLICY "Authenticated users can upload story media"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'story-media');

-- RLS policy: Anyone can view story media (public bucket)
CREATE POLICY "Anyone can view story media"
ON storage.objects FOR SELECT
USING (bucket_id = 'story-media');

-- RLS policy: Users can delete their own uploads
CREATE POLICY "Users can delete own story media"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'story-media' AND auth.uid()::text = (storage.foldername(name))[1]);
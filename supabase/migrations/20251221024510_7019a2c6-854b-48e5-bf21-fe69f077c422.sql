-- Create gallery_items table for standalone uploads
CREATE TABLE public.gallery_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  uploaded_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('image', 'video')),
  caption TEXT,
  taken_at DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.gallery_items ENABLE ROW LEVEL SECURITY;

-- Everyone authenticated can view
CREATE POLICY "Authenticated users can view gallery items"
  ON public.gallery_items FOR SELECT USING (true);

-- Users can upload
CREATE POLICY "Authenticated users can upload gallery items"
  ON public.gallery_items FOR INSERT
  WITH CHECK (uploaded_by IN (SELECT id FROM profiles WHERE user_id = auth.uid()));

-- Users can delete their own
CREATE POLICY "Users can delete own gallery items"
  ON public.gallery_items FOR DELETE
  USING (uploaded_by IN (SELECT id FROM profiles WHERE user_id = auth.uid()));
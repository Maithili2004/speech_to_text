-- Supabase SQL Setup for Speech-to-Text Application
-- Run this SQL in the Supabase SQL Editor

--  Create the transcriptions table
CREATE TABLE IF NOT EXISTS public.transcriptions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_url TEXT,
    transcription_text TEXT NOT NULL,
    duration INTEGER, -- Duration in seconds (optional)
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

--  Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_transcriptions_user_id ON public.transcriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_transcriptions_created_at ON public.transcriptions(created_at DESC);

--  Enable Row Level Security (RLS)
ALTER TABLE public.transcriptions ENABLE ROW LEVEL SECURITY;

--  Create RLS Policies

-- Policy: Users can only view their own transcriptions
CREATE POLICY "Users can view own transcriptions"
ON public.transcriptions
FOR SELECT
USING (auth.uid() = user_id);

-- Policy: Users can insert their own transcriptions
CREATE POLICY "Users can insert own transcriptions"
ON public.transcriptions
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update their own transcriptions
CREATE POLICY "Users can update own transcriptions"
ON public.transcriptions
FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Policy: Users can delete their own transcriptions
CREATE POLICY "Users can delete own transcriptions"
ON public.transcriptions
FOR DELETE
USING (auth.uid() = user_id);

--  Create function to automatically update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for updated_at
DROP TRIGGER IF EXISTS update_transcriptions_updated_at ON public.transcriptions;
CREATE TRIGGER update_transcriptions_updated_at
    BEFORE UPDATE ON public.transcriptions
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

--  Grant permissions (for service role access)
GRANT ALL ON public.transcriptions TO postgres;
GRANT ALL ON public.transcriptions TO service_role;

--  Create Storage Bucket for Audio Files 

-- Commands to use Supabase Storage for audio files
-- Insert the bucket (if it doesn't exist)
INSERT INTO storage.buckets (id, name, public)
VALUES ('audio-files', 'audio-files', true)
ON CONFLICT (id) DO NOTHING;

-- Policy: Allow authenticated users to upload
CREATE POLICY "Authenticated users can upload audio"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'audio-files');

-- Policy: Allow authenticated users to read their own files
CREATE POLICY "Users can read own audio files"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'audio-files');

-- Policy: Allow authenticated users to delete their own files
CREATE POLICY "Users can delete own audio files"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'audio-files');


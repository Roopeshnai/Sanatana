-- Enable RLS for the storage.objects table
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Create policy to allow authenticated users to upload to the 'meditations' bucket
CREATE POLICY "Allow authenticated uploads to meditations"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK ( bucket_id = 'meditations' AND auth.role() = 'authenticated' );

-- Create policy to allow authenticated users to upload to the 'bhajans' bucket
CREATE POLICY "Allow authenticated uploads to bhajans"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK ( bucket_id = 'bhajans' AND auth.role() = 'authenticated' );

-- Since the buckets are public, we also need policies to allow reads.
-- This policy allows anyone to view files in the 'meditations' bucket.
CREATE POLICY "Allow public read access to meditations"
ON storage.objects FOR SELECT
USING ( bucket_id = 'meditations' );

-- This policy allows anyone to view files in the 'bhajans' bucket.
CREATE POLICY "Allow public read access to bhajans"
ON storage.objects FOR SELECT
USING ( bucket_id = 'bhajans' );

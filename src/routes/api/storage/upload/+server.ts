import { json } from '@sveltejs/kit';
import type { RequestHandler } from '@sveltejs/kit';
import { createClient } from '@supabase/supabase-js';
import { PUBLIC_SUPABASE_URL } from '$env/static/public';
import { SUPABASE_SERVICE_ROLE_KEY } from '$env/static/private';

// Initialize Supabase client with service role key for server-side operations
const supabase = createClient(PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  }
});

// Map content types to bucket names (matching your actual buckets)
const BUCKET_MAP: Record<string, string> = {
  meditation: 'meditation',
  bhajan: 'bhajan',
  deity: 'deity',
  festival: 'festival',
  scripture: 'scripture',
  practice: 'practice',
  mantra: 'mantra',
  general: 'uploads',
};

export const POST: RequestHandler = async ({ request, locals }) => {
  try {
    // Check if user is authenticated (optional - depends on your auth setup)
    // const session = await locals.getSession();
    // if (!session) {
    //   return json({ error: 'Unauthorized' }, { status: 401 });
    // }

    const formData = await request.formData();
    const file = formData.get('file') as File;
    const contentType = formData.get('contentType') as string;
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    const tags = formData.get('tags') as string;

    if (!file) {
      return json({ error: 'No file provided' }, { status: 400 });
    }

    // Determine bucket
    const bucket = BUCKET_MAP[contentType?.toLowerCase()] || 'uploads';
    
    // Generate unique filename
    const timestamp = Date.now();
    const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const filePath = `${timestamp}-${sanitizedName}`;

    console.log(`Server uploading to bucket: ${bucket}, path: ${filePath}`);

    // Convert File to ArrayBuffer then to Blob for Supabase
    const arrayBuffer = await file.arrayBuffer();
    const blob = new Blob([arrayBuffer], { type: file.type });

    // Upload to Supabase Storage
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(filePath, blob, {
        contentType: file.type,
        cacheControl: '3600',
        upsert: false,
      });

    if (error) {
      console.error('Supabase upload error:', error);
      return json({ 
        error: `Upload failed: ${error.message}`,
        details: error 
      }, { status: 500 });
    }

    // Construct the public URL manually to ensure it works for playback
    const fileUrl = `${PUBLIC_SUPABASE_URL}/storage/v1/object/public/${bucket}/${encodeURIComponent(filePath)}`;

    console.log('✅ Server upload successful:', fileUrl);

    // Return success with file URL and metadata
    return json({
      success: true,
      data: {
        fileUrl,
        filePath,
        bucket,
        title,
        description,
        tags: tags ? tags.split(',').map(t => t.trim()).filter(Boolean) : [],
        fileType: file.type.startsWith('audio/') ? 'audio' : 
                  file.type.startsWith('video/') ? 'video' : 
                  file.type.startsWith('image/') ? 'image' : 'file',
        contentType,
        uploadedAt: new Date().toISOString(),
      }
    });

  } catch (error) {
    console.error('Server upload error:', error);
    return json({ 
      error: 'Server upload failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
};

import { json } from '@sveltejs/kit';
import { dataService } from '$lib/services/dataService';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request }) => {
  try {
    const data = await request.json();
    
    // Validate required fields
    if (!data.title || !data.contentType) {
      return json(
        { success: false, error: 'Title and content type are required' },
        { status: 400 }
      );
    }

    // Handle image URL - use uploaded image if provided, otherwise use default
    let imageUrl = 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400'; // Default
    
    // If user provided an image URL (from upload), use it
    if (data.imageUrl) {
      imageUrl = data.imageUrl;
    } else {
      // Set content-type specific default images only if no image was uploaded
      switch (data.contentType) {
        case 'deity':
          imageUrl = 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400';
          break;
        case 'personality':
          imageUrl = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400';
          break;
        case 'bhajan':
          imageUrl = 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400';
          break;
        case 'mantra':
          imageUrl = 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400';
          break;
        case 'meditation':
          imageUrl = 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400';
          break;
        case 'scripture':
          imageUrl = 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400';
          break;
        case 'event':
          imageUrl = 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400';
          break;
        case 'puja':
          imageUrl = 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=400';
          break;
        case 'practice':
          imageUrl = 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400';
          break;
      }
    }

    // Prepare content data for database
    const contentData = {
      type: data.contentType,
      title: data.title,
      description: data.description || '',
      image: imageUrl,
      sanskrit: data.sanskrit || null,
      transliteration: data.transliteration || null,
      benefits: data.benefits || data.description || '',
      duration: data.duration || null,
      audio_url: data.audioUrl || null,
      video_url: data.videoUrl || null,
      created_by: 1 // For now, using default user ID - replace with actual user ID from auth
    };

    // Save to database
    const result = await dataService.createContent(contentData);
    
    return json({
      success: true,
      message: `${data.contentType} created successfully!`,
      data: result
    });

  } catch (error) {
    console.error('Error creating content:', error);
    return json(
      { success: false, error: 'Failed to create content' },
      { status: 500 }
    );
  }
};

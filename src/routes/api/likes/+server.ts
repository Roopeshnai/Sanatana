import { json } from '@sveltejs/kit';
import { dataService } from '$lib/services/dataService';
import type { RequestHandler } from './$types';

// POST - Toggle like
export const POST: RequestHandler = async ({ request }) => {
  try {
    const { userId, contentId } = await request.json();
    
    if (!userId || !contentId) {
      return json(
        { success: false, error: 'User ID and Content ID are required' },
        { status: 400 }
      );
    }

    // For now, we'll just increment/decrement the likes count
    // In a full implementation, you'd track user likes in a separate table
    const content = await dataService.getContentById(contentId);
    
    if (!content) {
      return json(
        { success: false, error: 'Content not found' },
        { status: 404 }
      );
    }

    // Simple implementation - just increment likes
    const newLikes = (content.likes || 0) + 1;
    await dataService.updateContent(contentId, { likes: newLikes });
    
    return json({
      success: true,
      message: 'Content liked successfully!',
      data: { likes: newLikes, liked: true }
    });

  } catch (error) {
    console.error('Error toggling like:', error);
    return json(
      { success: false, error: 'Failed to toggle like' },
      { status: 500 }
    );
  }
};

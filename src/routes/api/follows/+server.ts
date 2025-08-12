import { json } from '@sveltejs/kit';
import { InteractionService } from '$lib/services/dataService';
import type { RequestHandler } from './$types';

// POST - Toggle follow
export const POST: RequestHandler = async ({ request }) => {
  try {
    const { followerId, followingId } = await request.json();
    
    if (!followerId || !followingId) {
      return json(
        { success: false, error: 'Follower ID and Following ID are required' },
        { status: 400 }
      );
    }

    if (followerId === followingId) {
      return json(
        { success: false, error: 'Cannot follow yourself' },
        { status: 400 }
      );
    }

    const result = await InteractionService.toggleFollow(followerId, followingId);
    
    return json({
      success: true,
      message: result.action === 'followed' ? 'User followed successfully!' : 'User unfollowed successfully!',
      data: result
    });

  } catch (error) {
    console.error('Error toggling follow:', error);
    return json(
      { success: false, error: 'Failed to toggle follow' },
      { status: 500 }
    );
  }
};

import { json } from '@sveltejs/kit';
import { BookmarkService } from '$lib/services/BookmarkService';
import type { RequestHandler } from './$types';

const bookmarkService = new BookmarkService();

// GET user bookmarks
export const GET: RequestHandler = async ({ url }) => {
  try {
    const userId = url.searchParams.get('userId');
    
    if (!userId) {
      return json(
        { success: false, error: 'User ID is required' },
        { status: 400 }
      );
    }

    const bookmarks = await bookmarkService.getUserBookmarks(parseInt(userId));
    
    return json({
      success: true,
      data: bookmarks
    });

  } catch (error) {
    console.error('Error fetching bookmarks:', error);
    return json(
      { success: false, error: 'Failed to fetch bookmarks' },
      { status: 500 }
    );
  }
};

// POST - Toggle bookmark
export const POST: RequestHandler = async ({ request }) => {
  try {
    const { userId, contentId } = await request.json();
    
    if (!userId || !contentId) {
      return json(
        { success: false, error: 'User ID and Content ID are required' },
        { status: 400 }
      );
    }

    const result = await bookmarkService.toggleBookmark(userId, contentId);
    
    return json({
      success: true,
      message: result.bookmarked ? 'Bookmark added' : 'Bookmark removed',
      data: result
    });

  } catch (error) {
    console.error('Error toggling bookmark:', error);
    return json(
      { success: false, error: 'Failed to toggle bookmark' },
      { status: 500 }
    );
  }
};

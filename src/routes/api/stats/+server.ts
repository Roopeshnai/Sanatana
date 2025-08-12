import { json } from '@sveltejs/kit';
import { dataService } from '$lib/services/dataService';
import { BookmarkService } from '$lib/services/BookmarkService';
import type { RequestHandler } from './$types';

const bookmarkService = new BookmarkService();

// GET - Get dashboard statistics
export const GET: RequestHandler = async ({ url }) => {
  try {
    const userId = url.searchParams.get('userId');
    
    // Get content counts by type
    const contentStats = await dataService.getContentStats();
    
    // Get user-specific stats if userId provided
    let userStats = {};
    if (userId) {
      const bookmarks = await bookmarkService.getUserBookmarks(parseInt(userId));
      userStats = {
        totalBookmarks: bookmarks.length,
        recentBookmarks: bookmarks.slice(0, 5)
      };
    }
    
    // Get popular content
    const popularContent = await dataService.getPopularContent(10);
    
    // Get recent content
    const recentContent = await dataService.getRecentContent(10);
    
    return json({
      success: true,
      data: {
        contentStats,
        userStats,
        popularContent,
        recentContent
      }
    });

  } catch (error) {
    console.error('Error fetching stats:', error);
    return json(
      { success: false, error: 'Failed to fetch statistics' },
      { status: 500 }
    );
  }
};

import { dataService, BookmarkService } from '$lib/services/dataService';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ cookies }) => {
  try {
    // Get all content types for dashboard
    const [deities, mantras, bhajans, meditations, events] = await Promise.all([
      dataService.getContentByType('deity'),
      dataService.getContentByType('mantra'),
      dataService.getContentByType('bhajan'),
      dataService.getContentByType('meditation'),
      dataService.getContentByType('event')
    ]);

    // Get user bookmarks (using a mock user ID for now - in real app this would come from session)
    // You can replace this with actual user ID from your auth system
    let userBookmarks = [];
    let bookmarkCount = 0;
    
    try {
      // For now, using user ID 1 as example - replace with actual user ID from your auth
      const userId = 1; // This should come from your authentication system
      userBookmarks = await BookmarkService.getUserBookmarks(userId);
      bookmarkCount = userBookmarks.length;
    } catch (bookmarkError) {
      console.log('No bookmarks found or user not authenticated');
    }

    return {
      recentContent: [
        ...deities.slice(0, 3),
        ...mantras.slice(0, 3),
        ...bhajans.slice(0, 3),
        ...meditations.slice(0, 3),
        ...events.slice(0, 3)
      ].sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()).slice(0, 10),
      bookmarks: userBookmarks.slice(0, 5), // Show 5 most recent bookmarks
      stats: {
        totalContent: deities.length + mantras.length + bhajans.length + meditations.length + events.length,
        deities: deities.length,
        mantras: mantras.length,
        bhajans: bhajans.length,
        meditations: meditations.length,
        events: events.length,
        bookmarks: bookmarkCount
      }
    };
  } catch (error) {
    console.error('Error loading dashboard data:', error);
    return {
      recentContent: [],
      bookmarks: [],
      stats: {
        totalContent: 0,
        deities: 0,
        mantras: 0,
        bhajans: 0,
        meditations: 0,
        events: 0,
        bookmarks: 0
      }
    };
  }
};

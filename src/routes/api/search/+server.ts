import { json } from '@sveltejs/kit';
import { dataService } from '$lib/services/dataService';
import type { RequestHandler } from './$types';

// GET - Search content
export const GET: RequestHandler = async ({ url }) => {
  try {
    const query = url.searchParams.get('q');
    const type = url.searchParams.get('type');
    const limit = parseInt(url.searchParams.get('limit') || '20');
    const offset = parseInt(url.searchParams.get('offset') || '0');
    
    if (!query) {
      return json(
        { success: false, error: 'Search query is required' },
        { status: 400 }
      );
    }

    // Search across all content types or specific type
    const searchResults = await dataService.searchContent(query, type, limit, offset);
    
    return json({
      success: true,
      data: searchResults,
      pagination: {
        limit,
        offset,
        hasMore: searchResults.length === limit
      }
    });

  } catch (error) {
    console.error('Error searching content:', error);
    return json(
      { success: false, error: 'Failed to search content' },
      { status: 500 }
    );
  }
};

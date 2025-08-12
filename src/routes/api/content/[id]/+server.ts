import { json } from '@sveltejs/kit';
import { dataService } from '$lib/services/dataService';
import type { RequestHandler } from './$types';

// GET single content item
export const GET: RequestHandler = async ({ params }) => {
  try {
    const { id } = params;
    
    if (!id) {
      return json(
        { success: false, error: 'Content ID is required' },
        { status: 400 }
      );
    }

    const content = await dataService.getContentById(parseInt(id));
    
    if (!content) {
      return json(
        { success: false, error: 'Content not found' },
        { status: 404 }
      );
    }
    
    return json({
      success: true,
      data: content
    });

  } catch (error) {
    console.error('Error fetching content:', error);
    return json(
      { success: false, error: 'Failed to fetch content' },
      { status: 500 }
    );
  }
};

// UPDATE content item
export const PUT: RequestHandler = async ({ params, request }) => {
  try {
    const { id } = params;
    const data = await request.json();
    
    if (!id) {
      return json(
        { success: false, error: 'Content ID is required' },
        { status: 400 }
      );
    }

    const result = await dataService.updateContent(parseInt(id), data);
    
    return json({
      success: true,
      message: 'Content updated successfully!',
      data: result
    });

  } catch (error) {
    console.error('Error updating content:', error);
    return json(
      { success: false, error: 'Failed to update content' },
      { status: 500 }
    );
  }
};

// DELETE content item
export const DELETE: RequestHandler = async ({ params }) => {
  try {
    const { id } = params;
    
    if (!id) {
      return json(
        { success: false, error: 'Content ID is required' },
        { status: 400 }
      );
    }

    await dataService.deleteContent(parseInt(id));
    
    return json({
      success: true,
      message: 'Content deleted successfully!'
    });

  } catch (error) {
    console.error('Error deleting content:', error);
    return json(
      { success: false, error: 'Failed to delete content' },
      { status: 500 }
    );
  }
};

import { json } from '@sveltejs/kit';
import { CommentService } from '$lib/services/dataService';
import type { RequestHandler } from './$types';

// GET comments for content
export const GET: RequestHandler = async ({ url }) => {
  try {
    const contentId = url.searchParams.get('contentId');
    
    if (!contentId) {
      return json(
        { success: false, error: 'Content ID is required' },
        { status: 400 }
      );
    }

    const comments = await CommentService.getCommentsForContent(parseInt(contentId));
    
    return json({
      success: true,
      data: comments
    });

  } catch (error) {
    console.error('Error fetching comments:', error);
    return json(
      { success: false, error: 'Failed to fetch comments' },
      { status: 500 }
    );
  }
};

// POST - Add new comment
export const POST: RequestHandler = async ({ request }) => {
  try {
    const { contentId, userId, text, parentCommentId } = await request.json();
    
    if (!contentId || !userId || !text) {
      return json(
        { success: false, error: 'Content ID, User ID, and text are required' },
        { status: 400 }
      );
    }

    const comment = await CommentService.addComment({
      content_id: contentId,
      user_id: userId,
      text,
      parent_comment_id: parentCommentId || null
    });
    
    return json({
      success: true,
      message: 'Comment added successfully!',
      data: comment
    });

  } catch (error) {
    console.error('Error adding comment:', error);
    return json(
      { success: false, error: 'Failed to add comment' },
      { status: 500 }
    );
  }
};

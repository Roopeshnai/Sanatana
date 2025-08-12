import { json } from '@sveltejs/kit';
import { UserService, InteractionService } from '$lib/services/dataService';
import type { RequestHandler } from './$types';

// GET single user
export const GET: RequestHandler = async ({ params }) => {
  try {
    const { id } = params;
    
    if (!id) {
      return json(
        { success: false, error: 'User ID is required' },
        { status: 400 }
      );
    }

    const user = await UserService.getUserById(parseInt(id));
    
    if (!user) {
      return json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }
    
    return json({
      success: true,
      data: user
    });

  } catch (error) {
    console.error('Error fetching user:', error);
    return json(
      { success: false, error: 'Failed to fetch user' },
      { status: 500 }
    );
  }
};

// PUT - Update user
export const PUT: RequestHandler = async ({ params, request }) => {
  try {
    const { id } = params;
    const userData = await request.json();
    
    if (!id) {
      return json(
        { success: false, error: 'User ID is required' },
        { status: 400 }
      );
    }

    const user = await UserService.updateUser(parseInt(id), userData);
    
    return json({
      success: true,
      message: 'User updated successfully!',
      data: user
    });

  } catch (error) {
    console.error('Error updating user:', error);
    return json(
      { success: false, error: 'Failed to update user' },
      { status: 500 }
    );
  }
};

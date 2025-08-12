import { json } from '@sveltejs/kit';
import { UserService } from '$lib/services/dataService';
import type { RequestHandler } from './$types';

// GET all users or specific user
export const GET: RequestHandler = async ({ url }) => {
  try {
    const userId = url.searchParams.get('id');
    
    if (userId) {
      const user = await UserService.getUserById(parseInt(userId));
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
    } else {
      const users = await UserService.getUsers();
      return json({
        success: true,
        data: users
      });
    }

  } catch (error) {
    console.error('Error fetching users:', error);
    return json(
      { success: false, error: 'Failed to fetch users' },
      { status: 500 }
    );
  }
};

// POST - Create new user
export const POST: RequestHandler = async ({ request }) => {
  try {
    const userData = await request.json();
    
    if (!userData.username || !userData.email) {
      return json(
        { success: false, error: 'Username and email are required' },
        { status: 400 }
      );
    }

    const user = await UserService.createUser(userData);
    
    return json({
      success: true,
      message: 'User created successfully!',
      data: user
    });

  } catch (error) {
    console.error('Error creating user:', error);
    return json(
      { success: false, error: 'Failed to create user' },
      { status: 500 }
    );
  }
};

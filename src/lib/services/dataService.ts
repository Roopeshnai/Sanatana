import { db, content, users, comments, bookmarks, likes, follows } from '$lib/db/database';
import { eq, desc, count, sql } from 'drizzle-orm';
import type { User, BaseContent, Mantra, Bhajan, Deity, Meditation } from '$lib/types';

// Content service functions
export class ContentService {
  // Get all deities
  static async getDeities() {
    return await db.select().from(content).where(eq(content.type, 'deity')).orderBy(desc(content.created_at));
  }

  // Get all mantras
  static async getMantras() {
    return await db.select().from(content).where(eq(content.type, 'mantra')).orderBy(desc(content.created_at));
  }

  // Get all bhajans
  static async getBhajans() {
    return await db.select().from(content).where(eq(content.type, 'bhajan')).orderBy(desc(content.created_at));
  }

  // Get all meditations
  static async getMeditations() {
    return await db.select().from(content).where(eq(content.type, 'meditation')).orderBy(desc(content.created_at));
  }

  // Get content by ID with comments
  static async getContentById(id: number) {
    const contentItem = await db.select().from(content).where(eq(content.id, id)).limit(1);
    if (contentItem.length === 0) return null;

    const contentComments = await db
      .select({
        id: comments.id,
        text: comments.text,
        likes: comments.likes,
        created_at: comments.created_at,
        user: {
          id: users.id,
          username: users.username,
          name: users.name,
          avatar: users.avatar
        }
      })
      .from(comments)
      .leftJoin(users, eq(comments.user_id, users.id))
      .where(eq(comments.content_id, id))
      .orderBy(desc(comments.created_at));

    return {
      ...contentItem[0],
      comments: contentComments
    };
  }

  // Create new content
  static async createContent(contentData: {
    type: string;
    title?: string;
    description?: string;
    image?: string;
    audio_url?: string;
    duration?: string;
    sanskrit?: string;
    transliteration?: string;
    benefits?: string;
    created_by: number;
  }) {
    const result = await db.insert(content).values(contentData).returning();
    return result[0];
  }
}

// User service functions
export class UserService {
  // Get user by ID
  static async getUserById(id: number) {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0] || null;
  }

  // Get all users
  static async getUsers() {
    return await db.select().from(users).orderBy(desc(users.id));
  }

  // Create new user
  static async createUser(userData: {
    username: string;
    email: string;
    name?: string;
    avatar?: string;
    bio?: string;
  }) {
    const result = await db.insert(users).values(userData).returning();
    return result[0];
  }

  // Update user
  static async updateUser(id: number, userData: Partial<{
    username: string;
    email: string;
    name: string;
    avatar: string;
    bio: string;
  }>) {
    const result = await db.update(users).set(userData).where(eq(users.id, id)).returning();
    return result[0];
  }
}

// Comment service functions
export class CommentService {
  // Add comment to content
  static async addComment(commentData: {
    content_id: number;
    user_id: number;
    text: string;
    parent_comment_id?: number;
  }) {
    const result = await db.insert(comments).values(commentData).returning();
    return result[0];
  }

  // Get comments for content
  static async getCommentsForContent(contentId: number) {
    return await db
      .select({
        id: comments.id,
        text: comments.text,
        likes: comments.likes,
        created_at: comments.created_at,
        parent_comment_id: comments.parent_comment_id,
        user: {
          id: users.id,
          username: users.username,
          name: users.name,
          avatar: users.avatar
        }
      })
      .from(comments)
      .leftJoin(users, eq(comments.user_id, users.id))
      .where(eq(comments.content_id, contentId))
      .orderBy(desc(comments.created_at));
  }
}

// Interaction service functions
export class InteractionService {
  // Toggle like on content
  static async toggleContentLike(userId: number, contentId: number) {
    // Check if like exists
    const existingLike = await db
      .select()
      .from(likes)
      .where(sql`${likes.user_id} = ${userId} AND ${likes.content_id} = ${contentId}`)
      .limit(1);

    if (existingLike.length > 0) {
      // Remove like
      await db.delete(likes).where(sql`${likes.user_id} = ${userId} AND ${likes.content_id} = ${contentId}`);
      
      // Decrease like count
      await db
        .update(content)
        .set({ likes: sql`${content.likes} - 1` })
        .where(eq(content.id, contentId));
      
      return { action: 'unliked' };
    } else {
      // Add like
      await db.insert(likes).values({ user_id: userId, content_id: contentId });
      
      // Increase like count
      await db
        .update(content)
        .set({ likes: sql`${content.likes} + 1` })
        .where(eq(content.id, contentId));
      
      return { action: 'liked' };
    }
  }

  // Follow/unfollow user
  static async toggleFollow(followerId: number, followingId: number) {
    const existingFollow = await db
      .select()
      .from(follows)
      .where(sql`${follows.follower_id} = ${followerId} AND ${follows.following_id} = ${followingId}`)
      .limit(1);

    if (existingFollow.length > 0) {
      // Unfollow
      await db.delete(follows).where(sql`${follows.follower_id} = ${followerId} AND ${follows.following_id} = ${followingId}`);
      
      // Update counts
      await db.update(users).set({ following: sql`${users.following} - 1` }).where(eq(users.id, followerId));
      await db.update(users).set({ followers: sql`${users.followers} - 1` }).where(eq(users.id, followingId));
      
      return { action: 'unfollowed' };
    } else {
      // Follow
      await db.insert(follows).values({ follower_id: followerId, following_id: followingId });
      
      // Update counts
      await db.update(users).set({ following: sql`${users.following} + 1` }).where(eq(users.id, followerId));
      await db.update(users).set({ followers: sql`${users.followers} + 1` }).where(eq(users.id, followingId));
      
      return { action: 'followed' };
    }
  }
}

// Bookmark service
export class BookmarkService {
  // Toggle bookmark
  static async toggleBookmark(userId: number, contentId: number) {
    const existingBookmark = await db
      .select()
      .from(bookmarks)
      .where(sql`${bookmarks.user_id} = ${userId} AND ${bookmarks.content_id} = ${contentId}`)
      .limit(1);

    if (existingBookmark.length > 0) {
      await db.delete(bookmarks).where(sql`${bookmarks.user_id} = ${userId} AND ${bookmarks.content_id} = ${contentId}`);
      return { action: 'unbookmarked' };
    } else {
      await db.insert(bookmarks).values({ user_id: userId, content_id: contentId });
      return { action: 'bookmarked' };
    }
  }

  // Get user bookmarks
  static async getUserBookmarks(userId: number) {
    return await db
      .select({
        content: content,
        bookmarked_at: bookmarks.created_at
      })
      .from(bookmarks)
      .leftJoin(content, eq(bookmarks.content_id, content.id))
      .where(eq(bookmarks.user_id, userId))
      .orderBy(desc(bookmarks.created_at));
  }
}

// Main data service object for easier import
export const dataService = {
  // Get content by type
  async getContentByType(type: string) {
    return await db.select().from(content).where(eq(content.type, type)).orderBy(desc(content.created_at));
  },
  
  // Legacy methods for backward compatibility
  async getDeities() {
    return ContentService.getDeities();
  },
  
  async getMantras() {
    return ContentService.getMantras();
  },
  
  async getBhajans() {
    return ContentService.getBhajans();
  },
  
  async getMeditations() {
    return ContentService.getMeditations();
  },
  
  async getContentById(id: number) {
    return ContentService.getContentById(id);
  },
  
  async createContent(contentData: any) {
    return ContentService.createContent(contentData);
  },

  // Update content
  async updateContent(id: number, updateData: any) {
    const result = await db.update(content).set(updateData).where(eq(content.id, id)).returning();
    return result[0];
  },

  // Delete content
  async deleteContent(id: number) {
    await db.delete(content).where(eq(content.id, id));
  },

  // Search content
  async searchContent(query: string, type?: string, limit: number = 20, offset: number = 0) {
    let searchQuery = db.select().from(content);
    
    if (type) {
      searchQuery = searchQuery.where(sql`${content.type} = ${type} AND (${content.title} ILIKE ${`%${query}%`} OR ${content.description} ILIKE ${`%${query}%`})`);
    } else {
      searchQuery = searchQuery.where(sql`${content.title} ILIKE ${`%${query}%`} OR ${content.description} ILIKE ${`%${query}%`}`);
    }
    
    return await searchQuery.orderBy(desc(content.created_at)).limit(limit).offset(offset);
  },

  // Get content statistics
  async getContentStats() {
    const stats = await db
      .select({
        type: content.type,
        count: count()
      })
      .from(content)
      .groupBy(content.type);
    
    const totalContent = await db.select({ count: count() }).from(content);
    const totalUsers = await db.select({ count: count() }).from(users);
    
    return {
      byType: stats,
      totalContent: totalContent[0].count,
      totalUsers: totalUsers[0].count
    };
  },

  // Get popular content
  async getPopularContent(limit: number = 10) {
    return await db.select().from(content).orderBy(desc(content.likes), desc(content.views)).limit(limit);
  },

  // Get recent content
  async getRecentContent(limit: number = 10) {
    return await db.select().from(content).orderBy(desc(content.created_at)).limit(limit);
  },

  // Get personalities
  async getPersonalities() {
    return await db.select().from(content).where(eq(content.type, 'personality')).orderBy(desc(content.created_at));
  },

  // Get festivals
  async getFestivals() {
    return await db.select().from(content).where(eq(content.type, 'festival')).orderBy(desc(content.created_at));
  },

  // Get scriptures
  async getScriptures() {
    return await db.select().from(content).where(eq(content.type, 'scripture')).orderBy(desc(content.created_at));
  },

  // Get puja content
  async getPuja() {
    return await db.select().from(content).where(eq(content.type, 'puja')).orderBy(desc(content.created_at));
  },

  // Get spiritual practices
  async getSpiritualPractices() {
    return await db.select().from(content).where(eq(content.type, 'practice')).orderBy(desc(content.created_at));
  },

  // Increment view count
  async incrementViews(id: number) {
    await db.update(content).set({ views: sql`${content.views} + 1` }).where(eq(content.id, id));
  }
};

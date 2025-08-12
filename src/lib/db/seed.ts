import { db, users, content } from "./database";

export async function seedDatabase() {
  try {
    console.log("Seeding database with initial data...");

    // Create some initial users
    const seededUsers = await db
      .insert(users)
      .values([
        {
          username: "DevoteeRam",
          email: "devotee@example.com",
          name: "Rama Devotee",
          avatar:
            "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100",
          bio: "Follower of Sanatan Dharma, spreading love and devotion",
          followers: 245,
          following: 89,
        },
        {
          username: "SpiritualSeeker",
          email: "seeker@example.com",
          name: "Spiritual Seeker",
          avatar:
            "https://images.unsplash.com/photo-1494790108755-2616b612b784?w=100",
          bio: "On a journey of self-discovery through Hindu wisdom",
          followers: 156,
          following: 234,
        },
        {
          username: "GuruJi",
          email: "guru@example.com",
          name: "Guru Ji",
          avatar:
            "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100",
          bio: "Sharing ancient wisdom for modern seekers",
          followers: 892,
          following: 45,
        },
      ])
      .returning();

    console.log(`Created ${seededUsers.length} users`);

    // No initial content seeded. Start with empty content table.
    console.log("Database seeding completed successfully!");
    return {
      users: seededUsers,
      content: [],
    };
  } catch (error) {
    console.error("Error seeding database:", error);
    throw error;
  }
}

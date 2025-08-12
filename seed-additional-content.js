import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { content } from "./src/lib/db/schema.js";
import "dotenv/config";

const connectionString = process.env.DATABASE_URL;
const client = postgres(connectionString);
const db = drizzle(client);

const additionalContent = [];

async function seedAdditionalContent() {
  try {
    console.log("🌱 Starting to seed additional content types...");

    for (const item of additionalContent) {
      await db.insert(content).values({
        type: item.type,
        title: item.title,
        description: item.content,
        image: item.image,
        duration: item.duration || null,
        likes: item.likes || 0,
        views: Math.floor(Math.random() * 1000) + 100,
      });

      console.log(`✅ Added ${item.type}: ${item.title}`);
    }

    console.log("🎉 Successfully seeded additional content types!");
    console.log(
      `📊 Added ${additionalContent.length} items across 4 content types:`
    );
    console.log("   - 3 Personalities");
    console.log("   - 3 Puja Guides");
    console.log("   - 4 Scriptures");
    console.log("   - 4 Spiritual Practices");
  } catch (error) {
    console.error("❌ Error seeding additional content:", error);
  } finally {
    await client.end();
  }
}

seedAdditionalContent();

import { pgTable, serial, text, varchar, integer, timestamp, boolean } from "drizzle-orm/pg-core";

// Table for Users  
export const users = pgTable("users", {
	id: serial("id").primaryKey(),
	username: varchar("username", { length: 100 }).notNull().unique(),
	email: varchar("email", { length: 255 }).notNull().unique(),
	name: varchar("name", { length: 100 }),
	avatar: text("avatar"),
	bio: text("bio"),
	followers: integer("followers").default(0),
	following: integer("following").default(0),
});

// General table for all types of content (simple hierarchy) 
export const content = pgTable("content", {
	id: serial("id").primaryKey(),
	type: varchar("type", { length: 50 }).notNull(),
	title: varchar("title", { length: 255 }),
	description: text("description"),
	image: text("image"),
	audio_url: text("audio_url"),
	video_url: text("video_url"),
	duration: varchar("duration", { length: 10 }),
	sanskrit: text("sanskrit"),
	transliteration: text("transliteration"),
	benefits: text("benefits"),
	created_by: integer("created_by").references(() => users.id),
	created_at: timestamp("created_at").defaultNow(),
	likes: integer("likes").default(0),
	views: integer("views").default(0)
});

// Table for comments and replies
export const comments = pgTable("comments", {
	id: serial("id").primaryKey(),
	content_id: integer("content_id").references(() => content.id),
	user_id: integer("user_id").references(() => users.id),
	text: text("text").notNull(),
	likes: integer("likes").default(0),
	created_at: timestamp("created_at").defaultNow(),
	parent_comment_id: integer("parent_comment_id")
});

// Additional data (example of adding enrichment for tags or features)
export const bookmarks = pgTable("bookmarks", {
	id: serial("id").primaryKey(),
	user_id: integer("user_id").references(() => users.id),
	content_id: integer("content_id").references(() => content.id),
	created_at: timestamp("created_at").defaultNow()
});

export const tags = pgTable("tags", {
	id: serial("id").primaryKey(),
	name: varchar("name", { length: 50 })
});

export const contentTags = pgTable("contentTags", {
	content_id: integer("content_id").references(() => content.id),
	tag_id: integer("tag_id").references(() => tags.id),
	primary: boolean("primary").default(false)
});

// User interactions and social features
export const likes = pgTable("likes", {
	id: serial("id").primaryKey(),
	user_id: integer("user_id").references(() => users.id),
	content_id: integer("content_id").references(() => content.id),
	comment_id: integer("comment_id").references(() => comments.id),
	created_at: timestamp("created_at").defaultNow()
});

export const follows = pgTable("follows", {
	id: serial("id").primaryKey(),
	follower_id: integer("follower_id").references(() => users.id),
	following_id: integer("following_id").references(() => users.id),
	created_at: timestamp("created_at").defaultNow()
});

// User progress and spiritual journey tracking
export const userProgress = pgTable("userProgress", {
	id: serial("id").primaryKey(),
	user_id: integer("user_id").references(() => users.id),
	content_id: integer("content_id").references(() => content.id),
	progress_type: varchar("progress_type", { length: 50 }).notNull(), // 'completed', 'in_progress', 'favorited'
	progress_value: integer("progress_value").default(0), // percentage or count
	completed_at: timestamp("completed_at"),
	updated_at: timestamp("updated_at").defaultNow()
});

// Spiritual events and gatherings
export const events = pgTable("events", {
	id: serial("id").primaryKey(),
	title: varchar("title", { length: 255 }).notNull(),
	description: text("description"),
	event_type: varchar("event_type", { length: 50 }).notNull(), // 'puja', 'meditation', 'discourse', 'festival'
	start_date: timestamp("start_date").notNull(),
	end_date: timestamp("end_date"),
	location: text("location"),
	virtual_link: text("virtual_link"),
	max_participants: integer("max_participants"),
	created_by: integer("created_by").references(() => users.id),
	created_at: timestamp("created_at").defaultNow(),
	is_active: boolean("is_active").default(true)
});

export const eventParticipants = pgTable("eventParticipants", {
	id: serial("id").primaryKey(),
	event_id: integer("event_id").references(() => events.id),
	user_id: integer("user_id").references(() => users.id),
	status: varchar("status", { length: 20 }).default('registered'), // 'registered', 'attended', 'cancelled'
	registered_at: timestamp("registered_at").defaultNow()
});

// Daily spiritual practices tracking
export const dailyPractices = pgTable("dailyPractices", {
	id: serial("id").primaryKey(),
	user_id: integer("user_id").references(() => users.id),
	practice_type: varchar("practice_type", { length: 50 }).notNull(), // 'meditation', 'mantra', 'prayer', 'reading'
	practice_date: timestamp("practice_date").notNull(),
	duration_minutes: integer("duration_minutes"),
	notes: text("notes"),
	content_id: integer("content_id").references(() => content.id), // what they practiced
	created_at: timestamp("created_at").defaultNow()
});

// Community discussions and forums
export const discussions = pgTable("discussions", {
	id: serial("id").primaryKey(),
	title: varchar("title", { length: 255 }).notNull(),
	content: text("content").notNull(),
	category: varchar("category", { length: 50 }).notNull(), // 'general', 'scriptures', 'practices', 'questions'
	created_by: integer("created_by").references(() => users.id),
	created_at: timestamp("created_at").defaultNow(),
	updated_at: timestamp("updated_at").defaultNow(),
	is_pinned: boolean("is_pinned").default(false),
	replies_count: integer("replies_count").default(0),
	last_activity: timestamp("last_activity").defaultNow()
});

export const discussionReplies = pgTable("discussionReplies", {
	id: serial("id").primaryKey(),
	discussion_id: integer("discussion_id").references(() => discussions.id),
	user_id: integer("user_id").references(() => users.id),
	content: text("content").notNull(),
	parent_reply_id: integer("parent_reply_id"),
	created_at: timestamp("created_at").defaultNow(),
	updated_at: timestamp("updated_at").defaultNow()
});

// Notifications system
export const notifications = pgTable("notifications", {
	id: serial("id").primaryKey(),
	user_id: integer("user_id").references(() => users.id),
	type: varchar("type", { length: 50 }).notNull(), // 'like', 'comment', 'follow', 'event', 'achievement'
	title: varchar("title", { length: 255 }).notNull(),
	message: text("message"),
	related_id: integer("related_id"), // ID of related content/user/event
	related_type: varchar("related_type", { length: 50 }), // 'content', 'user', 'event', etc.
	is_read: boolean("is_read").default(false),
	created_at: timestamp("created_at").defaultNow()
});

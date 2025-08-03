import { sql, relations } from 'drizzle-orm';
import {
  pgTable,
  varchar,
  text,
  timestamp,
  integer,
  decimal,
  boolean,
  jsonb,
  index,
  pgEnum
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (mandatory for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User roles enum
export const userRoleEnum = pgEnum('user_role', ['admin', 'editor']);

// Article status enum
export const articleStatusEnum = pgEnum('article_status', ['published', 'draft', 'scheduled']);

// Match status enum
export const matchStatusEnum = pgEnum('match_status', ['scheduled', 'live', 'finished', 'cancelled']);

// Event type enum
export const eventTypeEnum = pgEnum('event_type', ['goal', 'card_yellow', 'card_red', 'substitution', 'injury']);

// Users table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique().notNull(),
  password: varchar("password"),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: userRoleEnum("role").default('editor').notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Site settings table
export const settings = pgTable("settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  siteName: varchar("site_name", { length: 255 }).notNull(),
  logoUrl: varchar("logo_url"),
  primaryColor: varchar("primary_color", { length: 7 }).default('#1976D2'),
  secondaryColor: varchar("secondary_color", { length: 7 }).default('#00ACC1'),
  emailContact: varchar("email_contact"),
  socialLinks: jsonb("social_links").$type<{
    twitter?: string;
    instagram?: string;
    whatsapp?: string;
    youtube?: string;
  }>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Teams table
export const teams = pgTable("teams", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 255 }).notNull(),
  nameEn: varchar("name_en", { length: 255 }),
  logoUrl: varchar("logo_url"),
  city: varchar("city", { length: 255 }),
  stadium: varchar("stadium", { length: 255 }),
  coach: varchar("coach", { length: 255 }),
  foundedYear: integer("founded_year"),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Players table
export const players = pgTable("players", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 255 }).notNull(),
  nameEn: varchar("name_en", { length: 255 }),
  age: integer("age"),
  position: varchar("position", { length: 100 }),
  jerseyNumber: integer("jersey_number"),
  nationality: varchar("nationality", { length: 100 }),
  teamId: varchar("team_id").references(() => teams.id),
  photoUrl: varchar("photo_url"),
  height: integer("height"), // in cm
  weight: integer("weight"), // in kg
  marketValue: decimal("market_value", { precision: 15, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Matches table
export const matches = pgTable("matches", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  teamHomeId: varchar("team_home_id").references(() => teams.id).notNull(),
  teamAwayId: varchar("team_away_id").references(() => teams.id).notNull(),
  dateTime: timestamp("date_time").notNull(),
  stadium: varchar("stadium", { length: 255 }),
  league: varchar("league", { length: 255 }).default('Saudi Pro League'),
  status: matchStatusEnum("status").default('scheduled').notNull(),
  scoreHome: integer("score_home").default(0),
  scoreAway: integer("score_away").default(0),
  attendance: integer("attendance"),
  referee: varchar("referee", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Match events table
export const events = pgTable("events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  matchId: varchar("match_id").references(() => matches.id).notNull(),
  type: eventTypeEnum("type").notNull(),
  playerId: varchar("player_id").references(() => players.id),
  minute: integer("minute").notNull(),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Transfers table
export const transfers = pgTable("transfers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  playerId: varchar("player_id").references(() => players.id).notNull(),
  fromTeamId: varchar("from_team_id").references(() => teams.id),
  toTeamId: varchar("to_team_id").references(() => teams.id).notNull(),
  transferFee: decimal("transfer_fee", { precision: 15, scale: 2 }),
  transferDate: timestamp("transfer_date").notNull(),
  contractLength: integer("contract_length"), // in years
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Articles table
export const articles = pgTable("articles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title", { length: 500 }).notNull(),
  titleEn: varchar("title_en", { length: 500 }),
  content: text("content").notNull(),
  contentEn: text("content_en"),
  excerpt: text("excerpt"),
  excerptEn: text("excerpt_en"),
  featuredImageUrl: varchar("featured_image_url"),
  seoTitle: varchar("seo_title", { length: 500 }),
  seoDescription: text("seo_description"),
  seoKeywords: text("seo_keywords"),
  ogImageUrl: varchar("og_image_url"),
  videoEmbedUrl: varchar("video_embed_url"),
  category: varchar("category", { length: 100 }).notNull(),
  tags: text("tags").array(),
  status: articleStatusEnum("status").default('draft').notNull(),
  publishedAt: timestamp("published_at"),
  scheduledAt: timestamp("scheduled_at"),
  viewCount: integer("view_count").default(0),
  authorId: varchar("author_id").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Player statistics table
export const stats = pgTable("stats", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  playerId: varchar("player_id").references(() => players.id).notNull(),
  season: varchar("season", { length: 10 }).notNull(),
  matchesPlayed: integer("matches_played").default(0),
  goals: integer("goals").default(0),
  assists: integer("assists").default(0),
  minutesPlayed: integer("minutes_played").default(0),
  yellowCards: integer("yellow_cards").default(0),
  redCards: integer("red_cards").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Site analytics table
export const analytics = pgTable("analytics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  date: timestamp("date").notNull(),
  pageViews: integer("page_views").default(0),
  uniqueVisitors: integer("unique_visitors").default(0),
  articleViews: integer("article_views").default(0),
  topArticles: jsonb("top_articles").$type<Array<{id: string, title: string, views: number}>>(),
  referralSources: jsonb("referral_sources").$type<Record<string, number>>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  articles: many(articles),
}));

export const teamsRelations = relations(teams, ({ many }) => ({
  players: many(players),
  homeMatches: many(matches, { relationName: "homeTeam" }),
  awayMatches: many(matches, { relationName: "awayTeam" }),
  transfersFrom: many(transfers, { relationName: "fromTeam" }),
  transfersTo: many(transfers, { relationName: "toTeam" }),
}));

export const playersRelations = relations(players, ({ one, many }) => ({
  team: one(teams, {
    fields: [players.teamId],
    references: [teams.id],
  }),
  events: many(events),
  transfers: many(transfers),
  stats: many(stats),
}));

export const matchesRelations = relations(matches, ({ one, many }) => ({
  homeTeam: one(teams, {
    fields: [matches.teamHomeId],
    references: [teams.id],
    relationName: "homeTeam",
  }),
  awayTeam: one(teams, {
    fields: [matches.teamAwayId],
    references: [teams.id],
    relationName: "awayTeam",
  }),
  events: many(events),
}));

export const eventsRelations = relations(events, ({ one }) => ({
  match: one(matches, {
    fields: [events.matchId],
    references: [matches.id],
  }),
  player: one(players, {
    fields: [events.playerId],
    references: [players.id],
  }),
}));

export const transfersRelations = relations(transfers, ({ one }) => ({
  player: one(players, {
    fields: [transfers.playerId],
    references: [players.id],
  }),
  fromTeam: one(teams, {
    fields: [transfers.fromTeamId],
    references: [teams.id],
    relationName: "fromTeam",
  }),
  toTeam: one(teams, {
    fields: [transfers.toTeamId],
    references: [teams.id],
    relationName: "toTeam",
  }),
}));

export const articlesRelations = relations(articles, ({ one }) => ({
  author: one(users, {
    fields: [articles.authorId],
    references: [users.id],
  }),
}));

export const statsRelations = relations(stats, ({ one }) => ({
  player: one(players, {
    fields: [stats.playerId],
    references: [players.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTeamSchema = createInsertSchema(teams).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPlayerSchema = createInsertSchema(players).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMatchSchema = createInsertSchema(matches).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertEventSchema = createInsertSchema(events).omit({
  id: true,
  createdAt: true,
});

export const insertTransferSchema = createInsertSchema(transfers).omit({
  id: true,
  createdAt: true,
});

export const insertArticleSchema = createInsertSchema(articles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  viewCount: true,
});

export const insertStatsSchema = createInsertSchema(stats).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSettingsSchema = createInsertSchema(settings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAnalyticsSchema = createInsertSchema(analytics).omit({
  id: true,
  createdAt: true,
});

// Types
export type UpsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertTeam = z.infer<typeof insertTeamSchema>;
export type Team = typeof teams.$inferSelect;
export type InsertPlayer = z.infer<typeof insertPlayerSchema>;
export type Player = typeof players.$inferSelect;
export type InsertMatch = z.infer<typeof insertMatchSchema>;
export type Match = typeof matches.$inferSelect;
export type InsertEvent = z.infer<typeof insertEventSchema>;
export type Event = typeof events.$inferSelect;
export type InsertTransfer = z.infer<typeof insertTransferSchema>;
export type Transfer = typeof transfers.$inferSelect;
export type InsertArticle = z.infer<typeof insertArticleSchema>;
export type Article = typeof articles.$inferSelect;
export type InsertStats = z.infer<typeof insertStatsSchema>;
export type Stats = typeof stats.$inferSelect;
export type InsertSettings = z.infer<typeof insertSettingsSchema>;
export type Settings = typeof settings.$inferSelect;
export type InsertAnalytics = z.infer<typeof insertAnalyticsSchema>;
export type Analytics = typeof analytics.$inferSelect;

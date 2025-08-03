import {
  users,
  teams,
  players,
  matches,
  events,
  transfers,
  articles,
  stats,
  settings,
  analytics,
  type User,
  type UpsertUser,
  type Team,
  type InsertTeam,
  type Player,
  type InsertPlayer,
  type Match,
  type InsertMatch,
  type Event,
  type InsertEvent,
  type Transfer,
  type InsertTransfer,
  type Article,
  type InsertArticle,
  type Stats,
  type InsertStats,
  type Settings,
  type InsertSettings,
  type Analytics,
  type InsertAnalytics,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, asc, and, or, like, count, sql, gte, lte } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: UpsertUser & { password?: string }): Promise<User>;
  updateUser(id: string, user: Partial<UpsertUser & { password?: string }>): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Teams operations
  getTeams(): Promise<Team[]>;
  getTeam(id: string): Promise<Team | undefined>;
  createTeam(team: InsertTeam): Promise<Team>;
  updateTeam(id: string, team: Partial<InsertTeam>): Promise<Team | undefined>;
  deleteTeam(id: string): Promise<void>;
  
  // Players operations
  getPlayers(teamId?: string): Promise<Player[]>;
  getPlayer(id: string): Promise<Player | undefined>;
  createPlayer(player: InsertPlayer): Promise<Player>;
  updatePlayer(id: string, player: Partial<InsertPlayer>): Promise<Player | undefined>;
  deletePlayer(id: string): Promise<void>;
  
  // Matches operations
  getMatches(limit?: number): Promise<Match[]>;
  getMatch(id: string): Promise<Match | undefined>;
  createMatch(match: InsertMatch): Promise<Match>;
  updateMatch(id: string, match: Partial<InsertMatch>): Promise<Match | undefined>;
  deleteMatch(id: string): Promise<void>;
  
  // Events operations
  getMatchEvents(matchId: string): Promise<Event[]>;
  createEvent(event: InsertEvent): Promise<Event>;
  deleteEvent(id: string): Promise<void>;
  
  // Transfers operations
  getTransfers(limit?: number): Promise<Transfer[]>;
  getTransfer(id: string): Promise<Transfer | undefined>;
  createTransfer(transfer: InsertTransfer): Promise<Transfer>;
  updateTransfer(id: string, transfer: Partial<InsertTransfer>): Promise<Transfer | undefined>;
  deleteTransfer(id: string): Promise<void>;
  
  // Articles operations
  getArticles(filters?: { status?: string; category?: string; limit?: number }): Promise<Article[]>;
  getArticle(id: string): Promise<Article | undefined>;
  createArticle(article: InsertArticle): Promise<Article>;
  updateArticle(id: string, article: Partial<InsertArticle>): Promise<Article | undefined>;
  deleteArticle(id: string): Promise<void>;
  incrementArticleViews(id: string): Promise<void>;
  
  // Stats operations
  getPlayerStats(playerId: string, season?: string): Promise<Stats[]>;
  upsertPlayerStats(stats: InsertStats): Promise<Stats>;
  
  // Settings operations
  getSettings(): Promise<Settings | undefined>;
  upsertSettings(settings: InsertSettings): Promise<Settings>;
  
  // Analytics operations
  getAnalytics(startDate?: Date, endDate?: Date): Promise<Analytics[]>;
  createAnalytics(analytics: InsertAnalytics): Promise<Analytics>;
  
  // Dashboard stats
  getDashboardStats(): Promise<{
    totalNews: number;
    dailyViews: number;
    totalTeams: number;
    activePlayers: number;
    recentArticles: Article[];
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(userData: UpsertUser & { password?: string }): Promise<User> {
    const [user] = await db.insert(users).values(userData).returning();
    return user;
  }

  async updateUser(id: string, userData: Partial<UpsertUser & { password?: string }>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ ...userData, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Teams operations
  async getTeams(): Promise<Team[]> {
    return await db.select().from(teams).orderBy(asc(teams.name));
  }

  async getTeam(id: string): Promise<Team | undefined> {
    const [team] = await db.select().from(teams).where(eq(teams.id, id));
    return team;
  }

  async createTeam(team: InsertTeam): Promise<Team> {
    const [newTeam] = await db.insert(teams).values(team).returning();
    return newTeam;
  }

  async updateTeam(id: string, team: Partial<InsertTeam>): Promise<Team | undefined> {
    const [updatedTeam] = await db
      .update(teams)
      .set({ ...team, updatedAt: new Date() })
      .where(eq(teams.id, id))
      .returning();
    return updatedTeam;
  }

  async deleteTeam(id: string): Promise<void> {
    await db.delete(teams).where(eq(teams.id, id));
  }

  // Players operations
  async getPlayers(teamId?: string): Promise<Player[]> {
    if (teamId) {
      return await db.select().from(players).where(eq(players.teamId, teamId)).orderBy(asc(players.name));
    }
    return await db.select().from(players).orderBy(asc(players.name));
  }

  async getPlayer(id: string): Promise<Player | undefined> {
    const [player] = await db.select().from(players).where(eq(players.id, id));
    return player;
  }

  async createPlayer(player: InsertPlayer): Promise<Player> {
    const [newPlayer] = await db.insert(players).values(player).returning();
    return newPlayer;
  }

  async updatePlayer(id: string, player: Partial<InsertPlayer>): Promise<Player | undefined> {
    const [updatedPlayer] = await db
      .update(players)
      .set({ ...player, updatedAt: new Date() })
      .where(eq(players.id, id))
      .returning();
    return updatedPlayer;
  }

  async deletePlayer(id: string): Promise<void> {
    await db.delete(players).where(eq(players.id, id));
  }

  // Matches operations
  async getMatches(limit = 50): Promise<Match[]> {
    return await db.select().from(matches).orderBy(desc(matches.dateTime)).limit(limit);
  }

  async getMatch(id: string): Promise<Match | undefined> {
    const [match] = await db.select().from(matches).where(eq(matches.id, id));
    return match;
  }

  async createMatch(match: InsertMatch): Promise<Match> {
    const [newMatch] = await db.insert(matches).values(match).returning();
    return newMatch;
  }

  async updateMatch(id: string, match: Partial<InsertMatch>): Promise<Match | undefined> {
    const [updatedMatch] = await db
      .update(matches)
      .set({ ...match, updatedAt: new Date() })
      .where(eq(matches.id, id))
      .returning();
    return updatedMatch;
  }

  async deleteMatch(id: string): Promise<void> {
    await db.delete(matches).where(eq(matches.id, id));
  }

  // Events operations
  async getMatchEvents(matchId: string): Promise<Event[]> {
    return await db.select().from(events).where(eq(events.matchId, matchId)).orderBy(asc(events.minute));
  }

  async createEvent(event: InsertEvent): Promise<Event> {
    const [newEvent] = await db.insert(events).values(event).returning();
    return newEvent;
  }

  async deleteEvent(id: string): Promise<void> {
    await db.delete(events).where(eq(events.id, id));
  }

  // Transfers operations
  async getTransfers(limit = 50): Promise<Transfer[]> {
    return await db.select().from(transfers).orderBy(desc(transfers.transferDate)).limit(limit);
  }

  async getTransfer(id: string): Promise<Transfer | undefined> {
    const [transfer] = await db.select().from(transfers).where(eq(transfers.id, id));
    return transfer;
  }

  async createTransfer(transfer: InsertTransfer): Promise<Transfer> {
    const [newTransfer] = await db.insert(transfers).values(transfer).returning();
    return newTransfer;
  }

  async updateTransfer(id: string, transfer: Partial<InsertTransfer>): Promise<Transfer | undefined> {
    const [updatedTransfer] = await db
      .update(transfers)
      .set(transfer)
      .where(eq(transfers.id, id))
      .returning();
    return updatedTransfer;
  }

  async deleteTransfer(id: string): Promise<void> {
    await db.delete(transfers).where(eq(transfers.id, id));
  }

  // Articles operations
  async getArticles(filters?: { status?: string; category?: string; limit?: number }): Promise<Article[]> {
    let query = db.select().from(articles);
    
    const conditions = [];
    if (filters?.status) {
      conditions.push(eq(articles.status, filters.status as any));
    }
    if (filters?.category) {
      conditions.push(eq(articles.category, filters.category));
    }
    
    if (conditions.length > 0) {
      return await db.select().from(articles)
        .where(and(...conditions))
        .orderBy(desc(articles.createdAt))
        .limit(filters?.limit || 50);
    }
    
    return await db.select().from(articles)
      .orderBy(desc(articles.createdAt))
      .limit(filters?.limit || 50);
  }

  async getArticle(id: string): Promise<Article | undefined> {
    const [article] = await db.select().from(articles).where(eq(articles.id, id));
    return article;
  }

  async createArticle(article: InsertArticle): Promise<Article> {
    const [newArticle] = await db.insert(articles).values(article).returning();
    return newArticle;
  }

  async updateArticle(id: string, article: Partial<InsertArticle>): Promise<Article | undefined> {
    const [updatedArticle] = await db
      .update(articles)
      .set({ ...article, updatedAt: new Date() })
      .where(eq(articles.id, id))
      .returning();
    return updatedArticle;
  }

  async deleteArticle(id: string): Promise<void> {
    await db.delete(articles).where(eq(articles.id, id));
  }

  async incrementArticleViews(id: string): Promise<void> {
    await db
      .update(articles)
      .set({ viewCount: sql`${articles.viewCount} + 1` })
      .where(eq(articles.id, id));
  }

  // Stats operations
  async getPlayerStats(playerId: string, season?: string): Promise<Stats[]> {
    const conditions = [eq(stats.playerId, playerId)];
    if (season) {
      conditions.push(eq(stats.season, season));
    }
    
    return await db.select().from(stats).where(and(...conditions));
  }

  async upsertPlayerStats(playerStats: InsertStats): Promise<Stats> {
    const [existingStats] = await db
      .select()
      .from(stats)
      .where(and(
        eq(stats.playerId, playerStats.playerId),
        eq(stats.season, playerStats.season)
      ));

    if (existingStats) {
      const [updatedStats] = await db
        .update(stats)
        .set({ ...playerStats, updatedAt: new Date() })
        .where(eq(stats.id, existingStats.id))
        .returning();
      return updatedStats;
    } else {
      const [newStats] = await db.insert(stats).values(playerStats).returning();
      return newStats;
    }
  }

  // Settings operations
  async getSettings(): Promise<Settings | undefined> {
    const [setting] = await db.select().from(settings).limit(1);
    return setting;
  }

  async upsertSettings(settingsData: InsertSettings): Promise<Settings> {
    const existingSetting = await this.getSettings();
    
    if (existingSetting) {
      const [updatedSettings] = await db
        .update(settings)
        .set({ ...settingsData, updatedAt: new Date() })
        .where(eq(settings.id, existingSetting.id))
        .returning();
      return updatedSettings;
    } else {
      const [newSettings] = await db.insert(settings).values(settingsData).returning();
      return newSettings;
    }
  }

  // Analytics operations
  async getAnalytics(startDate?: Date, endDate?: Date): Promise<Analytics[]> {
    let query = db.select().from(analytics);
    
    const conditions = [];
    if (startDate) {
      conditions.push(gte(analytics.date, startDate));
    }
    if (endDate) {
      conditions.push(lte(analytics.date, endDate));
    }
    
    if (conditions.length > 0) {
      return await db.select().from(analytics)
        .where(and(...conditions))
        .orderBy(desc(analytics.date));
    }
    
    return await db.select().from(analytics)
      .orderBy(desc(analytics.date));
  }

  async createAnalytics(analyticsData: InsertAnalytics): Promise<Analytics> {
    const [newAnalytics] = await db.insert(analytics).values(analyticsData).returning();
    return newAnalytics;
  }

  // Dashboard stats
  async getDashboardStats(): Promise<{
    totalNews: number;
    dailyViews: number;
    totalTeams: number;
    activePlayers: number;
    recentArticles: Article[];
  }> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const [totalNewsResult] = await db.select({ count: count() }).from(articles);
    const [totalTeamsResult] = await db.select({ count: count() }).from(teams);
    const [activePlayersResult] = await db.select({ count: count() }).from(players);
    
    // Get today's analytics
    const [todayAnalytics] = await db
      .select()
      .from(analytics)
      .where(gte(analytics.date, today))
      .limit(1);
    
    const recentArticles = await db
      .select()
      .from(articles)
      .orderBy(desc(articles.createdAt))
      .limit(5);

    return {
      totalNews: totalNewsResult.count,
      dailyViews: todayAnalytics?.pageViews || 0,
      totalTeams: totalTeamsResult.count,
      activePlayers: activePlayersResult.count,
      recentArticles,
    };
  }
}

export const storage = new DatabaseStorage();

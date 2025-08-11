import sqlite3 from 'sqlite3';
import { promisify } from 'util';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface SlackToken {
  id?: number;
  userId: string;
  teamId: string;
  accessToken: string;
  refreshToken?: string;
  expiresAt?: number;
  scope: string;
  teamName: string;
  createdAt: string;
  updatedAt: string;
}

export interface ScheduledMessage {
  id?: number;
  userId: string;
  teamId: string;
  channel: string;
  channelName: string;
  message: string;
  scheduledTime: string;
  status: 'pending' | 'sent' | 'cancelled' | 'failed';
  createdAt: string;
  updatedAt: string;
  errorMessage?: string;
}

export class Database {
  private db: sqlite3.Database | null = null;

  async initialize(): Promise<void> {
    return new Promise((resolve, reject) => {
      const dbPath = path.join(__dirname, '../../data/slack-connect.db');
      
      this.db = new sqlite3.Database(dbPath, (err) => {
        if (err) {
          reject(err);
          return;
        }
        console.log('📁 Connected to SQLite database');
        this.createTables()
          .then(() => resolve())
          .catch(reject);
      });
    });
  }

  private async createTables(): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    const run = promisify(this.db.run.bind(this.db));

    // Create tokens table
    await run(`
      CREATE TABLE IF NOT EXISTS slack_tokens (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId TEXT NOT NULL,
        teamId TEXT NOT NULL UNIQUE,
        accessToken TEXT NOT NULL,
        refreshToken TEXT,
        expiresAt INTEGER,
        scope TEXT NOT NULL,
        teamName TEXT NOT NULL,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create scheduled messages table
    await run(`
      CREATE TABLE IF NOT EXISTS scheduled_messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId TEXT NOT NULL,
        teamId TEXT NOT NULL,
        channel TEXT NOT NULL,
        channelName TEXT NOT NULL,
        message TEXT NOT NULL,
        scheduledTime DATETIME NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending',
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        errorMessage TEXT,
        FOREIGN KEY (teamId) REFERENCES slack_tokens (teamId)
      )
    `);

    console.log('✅ Database tables initialized');
  }

  async saveSlackToken(token: Omit<SlackToken, 'id' | 'createdAt' | 'updatedAt'>): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    const run = promisify(this.db.run.bind(this.db));
    
    await run(`
      INSERT OR REPLACE INTO slack_tokens 
      (userId, teamId, accessToken, refreshToken, expiresAt, scope, teamName, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    `, [
      token.userId,
      token.teamId,
      token.accessToken,
      token.refreshToken,
      token.expiresAt,
      token.scope,
      token.teamName
    ]);
  }

  async getSlackToken(teamId: string): Promise<SlackToken | null> {
    if (!this.db) throw new Error('Database not initialized');

    const get = promisify(this.db.get.bind(this.db));
    
    const result = await get(
      'SELECT * FROM slack_tokens WHERE teamId = ?',
      [teamId]
    ) as SlackToken | undefined;

    return result || null;
  }

  async updateSlackToken(teamId: string, updates: Partial<SlackToken>): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    const run = promisify(this.db.run.bind(this.db));
    
    const setClause = Object.keys(updates)
      .filter(key => key !== 'id' && key !== 'teamId')
      .map(key => `${key} = ?`)
      .join(', ');
    
    const values = Object.keys(updates)
      .filter(key => key !== 'id' && key !== 'teamId')
      .map(key => updates[key as keyof SlackToken]);

    await run(`
      UPDATE slack_tokens 
      SET ${setClause}, updatedAt = CURRENT_TIMESTAMP
      WHERE teamId = ?
    `, [...values, teamId]);
  }

  async saveScheduledMessage(message: Omit<ScheduledMessage, 'id' | 'createdAt' | 'updatedAt'>): Promise<number> {
    if (!this.db) throw new Error('Database not initialized');

    const run = promisify(this.db.run.bind(this.db));
    
    const result = await run(`
      INSERT INTO scheduled_messages 
      (userId, teamId, channel, channelName, message, scheduledTime, status)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [
      message.userId,
      message.teamId,
      message.channel,
      message.channelName,
      message.message,
      message.scheduledTime,
      message.status
    ]);

    return (result as any).lastID;
  }

  async getScheduledMessages(teamId: string, status?: string): Promise<ScheduledMessage[]> {
    if (!this.db) throw new Error('Database not initialized');

    const all = promisify(this.db.all.bind(this.db));
    
    let query = 'SELECT * FROM scheduled_messages WHERE teamId = ?';
    const params = [teamId];

    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }

    query += ' ORDER BY scheduledTime ASC';

    const results = await all(query, params) as ScheduledMessage[];
    return results;
  }

  async updateScheduledMessage(id: number, updates: Partial<ScheduledMessage>): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    const run = promisify(this.db.run.bind(this.db));
    
    const setClause = Object.keys(updates)
      .filter(key => key !== 'id')
      .map(key => `${key} = ?`)
      .join(', ');
    
    const values = Object.keys(updates)
      .filter(key => key !== 'id')
      .map(key => updates[key as keyof ScheduledMessage]);

    await run(`
      UPDATE scheduled_messages 
      SET ${setClause}, updatedAt = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [...values, id]);
  }

  async deleteScheduledMessage(id: number): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    const run = promisify(this.db.run.bind(this.db));
    await run('DELETE FROM scheduled_messages WHERE id = ?', [id]);
  }

  async getPendingMessages(): Promise<ScheduledMessage[]> {
    if (!this.db) throw new Error('Database not initialized');

    const all = promisify(this.db.all.bind(this.db));
    
    const results = await all(`
      SELECT * FROM scheduled_messages 
      WHERE status = 'pending' AND scheduledTime <= datetime('now')
      ORDER BY scheduledTime ASC
    `) as ScheduledMessage[];
    
    return results;
  }

  async close(): Promise<void> {
    if (!this.db) return;

    return new Promise((resolve, reject) => {
      this.db!.close((err) => {
        if (err) {
          reject(err);
          return;
        }
        console.log('📁 Database connection closed');
        resolve();
      });
    });
  }
}
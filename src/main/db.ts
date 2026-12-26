/** Two separate SQLite files: the game (save.db) never shares storage with real browsing (web.db). */
import { DatabaseSync } from 'node:sqlite';
import { join } from 'node:path';
import type { Bookmark, Doc, DownloadEntry, HistoryEntry, PermissionRule } from '../shared/api';

export class GameDb {
  private db: DatabaseSync;
  constructor(dir: string) {
    this.db = new DatabaseSync(join(dir, 'save.db'));
    this.db.exec(`PRAGMA journal_mode=WAL;
      CREATE TABLE IF NOT EXISTS kv (key TEXT PRIMARY KEY, value TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS docs (id TEXT PRIMARY KEY, folder TEXT NOT NULL, title TEXT NOT NULL, body TEXT NOT NULL, updated INTEGER NOT NULL);`);
  }
  get(key: string): unknown {
    const row = this.db.prepare('SELECT value FROM kv WHERE key = ?').get(key) as { value: string } | undefined;
    if (!row) return null;
    try { return JSON.parse(row.value); } catch { return null; }
  }
  set(key: string, value: unknown): void {
    this.db.prepare('INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').run(key, JSON.stringify(value ?? null));
  }
  docs(): Doc[] { return this.db.prepare('SELECT * FROM docs ORDER BY updated DESC').all() as unknown as Doc[]; }
  putDoc(d: Doc): void {
    this.db.prepare('INSERT INTO docs (id, folder, title, body, updated) VALUES (?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET folder = excluded.folder, title = excluded.title, body = excluded.body, updated = excluded.updated')
      .run(d.id, d.folder, d.title, d.body, d.updated);
  }
  removeDoc(id: string): void { this.db.prepare('DELETE FROM docs WHERE id = ?').run(id); }
  close(): void { this.db.close(); }
}

export class WebDb {
  private db: DatabaseSync;
  constructor(dir: string) {
    this.db = new DatabaseSync(join(dir, 'web.db'));
    this.db.exec(`PRAGMA journal_mode=WAL;
      CREATE TABLE IF NOT EXISTS history (url TEXT NOT NULL, title TEXT NOT NULL, at INTEGER NOT NULL);
      CREATE INDEX IF NOT EXISTS history_at ON history (at);
      CREATE TABLE IF NOT EXISTS bookmarks (url TEXT PRIMARY KEY, title TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS downloads (id TEXT PRIMARY KEY, data TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS permissions (origin TEXT NOT NULL, permission TEXT NOT NULL, allow INTEGER NOT NULL, PRIMARY KEY (origin, permission));`);
  }
  visit(url: string, title: string): void {
    const last = this.db.prepare('SELECT rowid AS id, url FROM history ORDER BY rowid DESC LIMIT 1').get() as { id: number; url: string } | undefined;
    if (last?.url === url) this.db.prepare('UPDATE history SET title = ?, at = ? WHERE rowid = ?').run(title, Date.now(), last.id);
    else this.db.prepare('INSERT INTO history (url, title, at) VALUES (?, ?, ?)').run(url, title, Date.now());
  }
  history(query: string): HistoryEntry[] {
    const like = `%${query.replace(/[\\%_]/g, '\\$&')}%`;
    return this.db.prepare("SELECT url, title, at FROM history WHERE url LIKE ? ESCAPE '\\' OR title LIKE ? ESCAPE '\\' ORDER BY at DESC, rowid DESC LIMIT 300").all(like, like) as unknown as HistoryEntry[];
  }
  bookmarks(): Bookmark[] { return this.db.prepare('SELECT url, title FROM bookmarks ORDER BY title').all() as unknown as Bookmark[]; }
  bookmark(b: Bookmark, on: boolean): void {
    if (on) this.db.prepare('INSERT INTO bookmarks (url, title) VALUES (?, ?) ON CONFLICT(url) DO UPDATE SET title = excluded.title').run(b.url, b.title);
    else this.db.prepare('DELETE FROM bookmarks WHERE url = ?').run(b.url);
  }
  downloads(): DownloadEntry[] {
    return (this.db.prepare('SELECT data FROM downloads ORDER BY rowid DESC LIMIT 100').all() as { data: string }[]).map((r) => JSON.parse(r.data) as DownloadEntry);
  }
  download(e: DownloadEntry): void {
    this.db.prepare('INSERT INTO downloads (id, data) VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data').run(e.id, JSON.stringify(e));
  }
  rule(origin: string, permission: string): boolean | null {
    const row = this.db.prepare('SELECT allow FROM permissions WHERE origin = ? AND permission = ?').get(origin, permission) as { allow: number } | undefined;
    return row ? !!row.allow : null;
  }
  setRule(origin: string, permission: string, allow: boolean): void {
    this.db.prepare('INSERT INTO permissions (origin, permission, allow) VALUES (?, ?, ?) ON CONFLICT(origin, permission) DO UPDATE SET allow = excluded.allow').run(origin, permission, allow ? 1 : 0);
  }
  revoke(origin: string, permission: string): void { this.db.prepare('DELETE FROM permissions WHERE origin = ? AND permission = ?').run(origin, permission); }
  rules(): PermissionRule[] {
    return (this.db.prepare('SELECT origin, permission, allow FROM permissions ORDER BY origin').all() as { origin: string; permission: string; allow: number }[]).map((r) => ({ ...r, allow: !!r.allow }));
  }
  clear(what: { history: boolean; permissions: boolean; downloads: boolean }): void {
    if (what.history) this.db.exec('DELETE FROM history');
    if (what.permissions) this.db.exec('DELETE FROM permissions');
    if (what.downloads) this.db.exec('DELETE FROM downloads');
  }
  close(): void { this.db.close(); }
}

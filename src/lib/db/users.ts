import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from "node:crypto";
import { getDb, one } from "./core.ts";
import { createChannelForUser } from "./channels.ts";
import type { User } from "../types.ts";

const SESSION_TTL = 30 * 86_400_000; // 30 days

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const expected = Buffer.from(hash, "hex");
  const actual = scryptSync(password, salt, 64);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export function getUser(id: string): User | null {
  return one<User>(getDb().prepare(`SELECT * FROM users WHERE id = ?`).get(id));
}

export function getUserByUsername(username: string): User | null {
  return one<User>(getDb().prepare(`SELECT * FROM users WHERE username = ?`).get(username.toLowerCase()));
}

/** Create a user + their channel. Throws if the username is taken. */
export function createUser(username: string, password: string): User {
  const clean = username.trim().toLowerCase();
  if (getUserByUsername(clean)) throw new Error("That username is taken.");
  const id = randomUUID();
  getDb()
    .prepare(`INSERT INTO users (id, username, password_hash, created_at) VALUES (?, ?, ?, ?)`)
    .run(id, clean, hashPassword(password), Date.now());
  createChannelForUser(id, username.trim());
  return getUser(id)!;
}

/** Returns the user on success, null on bad credentials. */
export function authenticate(username: string, password: string): User | null {
  const user = getUserByUsername(username.trim());
  if (!user) return null;
  return verifyPassword(password, user.password_hash) ? user : null;
}

// ---- Sessions -------------------------------------------------------------

export function createSession(userId: string): string {
  const id = randomBytes(24).toString("hex");
  const now = Date.now();
  getDb()
    .prepare(`INSERT INTO sessions (id, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)`)
    .run(id, userId, now, now + SESSION_TTL);
  return id;
}

export function getSessionUser(sessionId: string | undefined): User | null {
  if (!sessionId) return null;
  const row = getDb().prepare(`SELECT * FROM sessions WHERE id = ?`).get(sessionId) as
    | { user_id: string; expires_at: number }
    | undefined;
  if (!row) return null;
  if (row.expires_at < Date.now()) {
    deleteSession(sessionId);
    return null;
  }
  return getUser(row.user_id);
}

export function deleteSession(sessionId: string): void {
  getDb().prepare(`DELETE FROM sessions WHERE id = ?`).run(sessionId);
}

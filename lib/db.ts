/**
 * lib/db.ts
 * All user-persistence operations backed by Prisma + Supabase PostgreSQL.
 * The local db.json / fs fallback has been removed entirely.
 */
import { prisma } from "@/lib/prisma";

// ── Types ────────────────────────────────────────────────────────────────────

export interface UserRecord {
  id: string;
  email: string;
  passwordHash: string;
  createdAt: string; // ISO string for API compatibility
}

// ── User helpers ─────────────────────────────────────────────────────────────

export async function findUserByEmail(email: string): Promise<UserRecord | null> {
  const user = await prisma.user.findUnique({
    where: { email: email.trim().toLowerCase() },
  });
  if (!user) return null;
  return {
    id: user.id,
    email: user.email,
    passwordHash: user.passwordHash,
    createdAt: user.createdAt.toISOString(),
  };
}

export async function createUser(
  email: string,
  passwordHash: string
): Promise<UserRecord> {
  const user = await prisma.user.create({
    data: {
      email: email.trim().toLowerCase(),
      passwordHash,
    },
  });
  return {
    id: user.id,
    email: user.email,
    passwordHash: user.passwordHash,
    createdAt: user.createdAt.toISOString(),
  };
}

export async function updateUserPassword(
  email: string,
  newPasswordHash: string
): Promise<boolean> {
  try {
    await prisma.user.update({
      where: { email: email.trim().toLowerCase() },
      data: { passwordHash: newPasswordHash },
    });
    return true;
  } catch {
    return false;
  }
}

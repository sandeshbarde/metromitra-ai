import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { getPrisma } from '../db/prisma.js';
import { DatabaseUnavailableError } from './userService.js';

export interface SessionPayload {
  sub: string;
  email: string | null;
  displayName: string;
  role: 'COMMUTER' | 'GUEST' | 'ADMIN';
  isGuest: boolean;
  exp: number;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function signSessionToken(payload: Omit<SessionPayload, 'exp'>, ttlSeconds = 86_400): string {
  const full: SessionPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds
  };
  const data = Buffer.from(JSON.stringify(full)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', env.AUTH_SESSION_SECRET)
    .update(data)
    .digest('base64url');
  return `${data}.${sig}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  if (!data || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', env.AUTH_SESSION_SECRET)
    .update(data)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8')) as SessionPayload;
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function registerUser(input: {
  email: string;
  password: string;
  displayName: string;
}) {
  const prisma = getPrisma();
  if (!prisma) throw new DatabaseUnavailableError();

  const existing = await prisma.user.findUnique({ where: { email: input.email.toLowerCase() } });
  if (existing) {
    throw new Error('EMAIL_ALREADY_EXISTS');
  }

  const passwordHash = hashPassword(input.password);
  const user = await prisma.user.create({
    data: {
      externalId: `usr-${crypto.randomUUID()}`,
      email: input.email.toLowerCase(),
      passwordHash,
      displayName: input.displayName,
      role: 'COMMUTER',
      isGuest: false
    }
  });

  const token = signSessionToken({
    sub: user.externalId,
    email: user.email,
    displayName: user.displayName ?? input.displayName,
    role: 'COMMUTER',
    isGuest: false
  });

  return {
    token,
    user: {
      id: user.externalId,
      email: user.email,
      displayName: user.displayName,
      role: user.role,
      isGuest: false
    }
  };
}

export async function loginUser(input: { email: string; password: string }) {
  const prisma = getPrisma();
  if (!prisma) throw new DatabaseUnavailableError();

  const user = await prisma.user.findUnique({ where: { email: input.email.toLowerCase() } });
  if (!user || !user.passwordHash || !verifyPassword(input.password, user.passwordHash)) {
    throw new Error('INVALID_CREDENTIALS');
  }

  const role = user.role === 'ADMIN' ? 'ADMIN' : 'COMMUTER';
  const token = signSessionToken({
    sub: user.externalId,
    email: user.email,
    displayName: user.displayName ?? 'Commuter',
    role,
    isGuest: false
  });

  return {
    token,
    user: {
      id: user.externalId,
      email: user.email,
      displayName: user.displayName,
      role,
      isGuest: false
    }
  };
}

export function createGuestSession(displayName = 'Guest Commuter') {
  const guestId = `guest-${crypto.randomUUID()}`;
  const token = signSessionToken({
    sub: guestId,
    email: null,
    displayName,
    role: 'GUEST',
    isGuest: true
  });
  return {
    token,
    user: {
      id: guestId,
      email: null,
      displayName,
      role: 'GUEST',
      isGuest: true
    }
  };
}

import { getPrisma } from '../db/prisma.js';

export class DatabaseUnavailableError extends Error {
  constructor(message = 'PostgreSQL database is currently unavailable.') {
    super(message);
    this.name = 'DatabaseUnavailableError';
  }
}

async function ensureUser(externalId: string) {
  const prisma = getPrisma();
  if (!prisma) throw new DatabaseUnavailableError();
  try {
    return await prisma.user.upsert({
      where: { externalId },
      update: {},
      create: { externalId }
    });
  } catch {
    throw new DatabaseUnavailableError();
  }
}

export async function getUserPreferences(externalId: string) {
  const prisma = getPrisma();
  if (!prisma) throw new DatabaseUnavailableError();
  try {
    const user = await ensureUser(externalId);
    const prefs = await prisma.userPreference.findUnique({
      where: { userId: user.id }
    });
    return (
      prefs ?? {
        language: 'en',
        routePreference: 'fastest',
        theme: 'light',
        accessibleOnly: false
      }
    );
  } catch (err) {
    if (err instanceof DatabaseUnavailableError) throw err;
    throw new DatabaseUnavailableError();
  }
}

export async function saveUserPreferences(
  externalId: string,
  data: {
    language: string;
    routePreference: string;
    theme: string;
    accessibleOnly: boolean;
  }
) {
  const prisma = getPrisma();
  if (!prisma) throw new DatabaseUnavailableError();
  try {
    const user = await ensureUser(externalId);
    return await prisma.userPreference.upsert({
      where: { userId: user.id },
      update: data,
      create: { userId: user.id, ...data }
    });
  } catch (err) {
    if (err instanceof DatabaseUnavailableError) throw err;
    throw new DatabaseUnavailableError();
  }
}

export async function getUserHistory(externalId: string) {
  const prisma = getPrisma();
  if (!prisma) throw new DatabaseUnavailableError();
  try {
    const user = await ensureUser(externalId);
    return await prisma.journeySearch.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 25
    });
  } catch (err) {
    if (err instanceof DatabaseUnavailableError) throw err;
    throw new DatabaseUnavailableError();
  }
}

export async function recordJourneySearch(
  externalId: string,
  data: {
    originStationId: string;
    destinationStationId: string;
    preference: string;
    totalDistanceKm: number;
    estimatedMinutes: number | null;
    transfers: number;
  }
) {
  const prisma = getPrisma();
  if (!prisma) throw new DatabaseUnavailableError();
  try {
    const user = await ensureUser(externalId);
    return await prisma.journeySearch.create({
      data: { userId: user.id, ...data }
    });
  } catch (err) {
    if (err instanceof DatabaseUnavailableError) throw err;
    throw new DatabaseUnavailableError();
  }
}

export async function getSavedRoutes(externalId: string) {
  const prisma = getPrisma();
  if (!prisma) throw new DatabaseUnavailableError();
  try {
    const user = await ensureUser(externalId);
    return await prisma.savedRoute.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' }
    });
  } catch (err) {
    if (err instanceof DatabaseUnavailableError) throw err;
    throw new DatabaseUnavailableError();
  }
}

export async function createSavedRoute(
  externalId: string,
  data: {
    label: string;
    originStationId: string;
    destinationStationId: string;
    preference: string;
  }
) {
  const prisma = getPrisma();
  if (!prisma) throw new DatabaseUnavailableError();
  try {
    const user = await ensureUser(externalId);
    return await prisma.savedRoute.create({
      data: { userId: user.id, ...data }
    });
  } catch (err) {
    if (err instanceof DatabaseUnavailableError) throw err;
    throw new DatabaseUnavailableError();
  }
}

export async function deleteSavedRoute(externalId: string, routeId: string) {
  const prisma = getPrisma();
  if (!prisma) throw new DatabaseUnavailableError();
  try {
    const user = await ensureUser(externalId);
    await prisma.savedRoute.deleteMany({
      where: { id: routeId, userId: user.id }
    });
  } catch (err) {
    if (err instanceof DatabaseUnavailableError) throw err;
    throw new DatabaseUnavailableError();
  }
}

export async function getUserConversations(externalId: string) {
  const prisma = getPrisma();
  if (!prisma) throw new DatabaseUnavailableError();
  try {
    const user = await ensureUser(externalId);
    return await prisma.aiConversation.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 20,
      include: { messages: { orderBy: { createdAt: 'asc' } } }
    });
  } catch (err) {
    if (err instanceof DatabaseUnavailableError) throw err;
    throw new DatabaseUnavailableError();
  }
}

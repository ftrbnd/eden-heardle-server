import { redis } from './redis';
import { LeaderboardStats } from '../utils/schema';
import { Heardle, logger } from '../utils/logger';

const KEY = 'leaderboard';
// Guesses are written to the database by another service, so we can't invalidate on every change
const TTL_SECONDS = 60;

// Cache failures are logged and swallowed so that the leaderboard still works without Redis
export const getCachedLeaderboard = async (): Promise<LeaderboardStats | null> => {
  try {
    const cached = await redis.get(KEY);
    return cached ? JSON.parse(cached) : null;
  } catch (error: unknown) {
    logger(Heardle.Daily, 'Failed to read leaderboard cache: ', error);
    return null;
  }
};

export const cacheLeaderboard = async (leaderboard: LeaderboardStats) => {
  try {
    await redis.set(KEY, JSON.stringify(leaderboard), 'EX', TTL_SECONDS);
  } catch (error: unknown) {
    logger(Heardle.Daily, 'Failed to write leaderboard cache: ', error);
  }
};

export const clearCachedLeaderboard = async () => {
  try {
    await redis.del(KEY);
  } catch (error: unknown) {
    logger(Heardle.Daily, 'Failed to clear leaderboard cache: ', error);
  }
};

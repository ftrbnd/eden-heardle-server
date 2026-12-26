import { redis } from './redis';
import { env } from '../utils/env';
import { Heardle, logger } from '../utils/logger';

// The web app refuses guesses while this key exists, so both must use the same name
const KEY = 'daily_update';
// in case the job dies before releasing it
const TTL_SECONDS = 300;
// lets guesses that were accepted just before the lock finish saving
const DRAIN_MS = env.NODE_ENV === 'test' ? 0 : 5000;

export const withDailyUpdateLock = async <T>(update: () => Promise<T>): Promise<T> => {
  try {
    await redis.set(KEY, '1', 'EX', TTL_SECONDS);
    await new Promise((resolve) => setTimeout(resolve, DRAIN_MS));
  } catch (error: unknown) {
    // the new song matters more than the lock
    logger(Heardle.Daily, 'Failed to block guesses: ', error);
  }

  try {
    return await update();
  } finally {
    try {
      await redis.del(KEY);
    } catch (error: unknown) {
      logger(Heardle.Daily, 'Failed to unblock guesses: ', error);
    }
  }
};

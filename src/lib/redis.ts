import { Redis } from 'ioredis';
import { z } from 'zod';
import { env } from '../utils/env';

export const redis = new Redis(env.REDIS_URL, { lazyConnect: true }).on('connect', () => {
  if (env.NODE_ENV !== 'test') console.log('[Redis] Connected to eden-heardle-announcements');
});

export const announcementSchema = z.object({
  showBanner: z.boolean(),
  text: z.string(),
  link: z.string().optional().nullable(),
  status: z.enum(['success', 'info', 'error'])
});

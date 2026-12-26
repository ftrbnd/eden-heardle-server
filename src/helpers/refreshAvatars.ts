import { REST, Routes } from 'discord.js';
import prisma from '../lib/prisma';
import { clearCachedLeaderboard } from '../lib/leaderboardCache';
import { env } from '../utils/env';
import { Heardle, logger } from '../utils/logger';

export interface DiscordProfile {
  id: string;
  avatar: string | null;
}

// null when the user has no picture, so the web app shows its own default
export function getAvatarUrl({ id, avatar }: DiscordProfile): string | null {
  if (!avatar) return null;
  return `https://cdn.discordapp.com/avatars/${id}/${avatar}.${avatar.startsWith('a_') ? 'gif' : 'png'}`;
}

// discord.js queues requests to stay within Discord's rate limits
function discordUserFetcher(token: string) {
  const rest = new REST().setToken(token);
  return async (id: string) => (await rest.get(Routes.user(id))) as DiscordProfile;
}

export async function refreshAvatars(fetchUser?: (id: string) => Promise<DiscordProfile>) {
  if (!fetchUser) {
    if (!env.DISCORD_BOT_TOKEN) {
      logger(Heardle.Daily, 'DISCORD_BOT_TOKEN is not set, skipping avatar refresh');
      return;
    }
    fetchUser = discordUserFetcher(env.DISCORD_BOT_TOKEN);
  }

  const accounts = await prisma.account.findMany({
    where: {
      provider: 'discord'
    },
    select: {
      userId: true,
      providerAccountId: true,
      user: {
        select: {
          image: true
        }
      }
    }
  });

  let updated = 0;
  let failed = 0;

  for (const account of accounts) {
    try {
      const image = getAvatarUrl(await fetchUser(account.providerAccountId));
      if (image === account.user.image) continue;

      await prisma.user.update({
        where: {
          id: account.userId
        },
        data: {
          image
        }
      });
      updated++;
    } catch (error: unknown) {
      // one deleted Discord account shouldn't stop everyone else's refresh
      failed++;
      logger(Heardle.Daily, `Failed to refresh avatar for user ${account.userId}: `, error);

      // a rejected token would fail every remaining request
      if ((error as { status?: number }).status === 401) break;
    }
  }

  if (updated > 0) await clearCachedLeaderboard();
  logger(Heardle.Daily, `Refreshed avatars: ${updated} updated, ${failed} failed, ${accounts.length} total`);

  return { updated, failed };
}

import { z } from 'zod';
import { Song, User } from '@prisma/client';

export const postSchema = z.object({
  song: z.custom<Song>(),
  startTime: z.coerce.number(),
  userId: z.string()
});

export const deleteSchema = z.object({
  heardleId: z.string(),
  userId: z.string()
});

type LeaderboardUser = Pick<User, 'id' | 'name' | 'image' | 'earlySupporter'>;

interface TodayStat {
  data: string[];
  completedAt: string | null;
  user: LeaderboardUser;
  type: 'Today';
}

interface WinPctStat {
  data: number;
  user: LeaderboardUser;
  type: 'WinPct';
}

interface AccuracyStat {
  data: number;
  user: LeaderboardUser;
  type: 'Accuracy';
}

interface CurStrkStat {
  data: number;
  user: LeaderboardUser;
  type: 'CurStrk';
}

interface MaxStrkStat {
  data: number;
  user: LeaderboardUser;
  type: 'MaxStrk';
}
export interface LeaderboardStats {
  today: TodayStat[];
  winPercentages: WinPctStat[];
  accuracies: AccuracyStat[];
  currentStreaks: CurStrkStat[];
  maxStreaks: MaxStrkStat[];
}

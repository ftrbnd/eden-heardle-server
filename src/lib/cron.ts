import { env } from '../utils/env';
import { CronJob } from 'cron';
import { setDailySong, repeatCreateUnlimitedHeardle } from '../helpers/heardleGenerators';
import { refreshAvatars } from '../helpers/refreshAvatars';
import { Heardle, logger } from '../utils/logger';

export const registerDailyHeardleCronJob = () => {
  const environment = env.NODE_ENV;
  if (environment === 'test') return;

  const devMinuteFrequency = env.DAILY_HEARDLE_DEV_MINUTE_FREQUENCY;

  const time = environment === 'development' ? `*/${devMinuteFrequency} * * * *` : `${env.DAILY_HEARDLE_CRON_UTC_MINUTE} ${env.DAILY_HEARDLE_CRON_UTC_HOUR} * * *`;
  console.log(`[${environment.toUpperCase()}] environment cron time: ${time}`);
  const cron = new CronJob(time, setDailySong, null, true, 'utc');

  return cron;
};

export const registerUnlimitedHeardleCronJob = () => {
  if (process.env.NODE_ENV === 'test') return;

  const cron = new CronJob(`${env.UNLIMITED_HEARDLE_CRON_UTC_MINUTE} ${env.UNLIMITED_HEARDLE_CRON_UTC_HOUR} * * *`, () => repeatCreateUnlimitedHeardle(50), null, true, 'utc');

  return cron;
};

export const registerAvatarRefreshCronJob = () => {
  // production only, so development servers don't rewrite user records
  if (env.NODE_ENV !== 'production') return;

  const refresh = async () => {
    try {
      await refreshAvatars();
    } catch (error: unknown) {
      logger(Heardle.Daily, 'Avatar refresh failed: ', error);
    }
  };
  return new CronJob('0 5 * * *', refresh, null, true, 'utc');
};

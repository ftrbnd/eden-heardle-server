import { env } from './utils/env';

import app from './app';
import { registerAvatarRefreshCronJob, registerDailyHeardleCronJob, registerUnlimitedHeardleCronJob } from './lib/cron';

registerDailyHeardleCronJob();
registerUnlimitedHeardleCronJob();
registerAvatarRefreshCronJob();

app.listen(env.PORT, () => {
  console.log(`[HTTP] ${env.NODE_ENV} server ready at port ${env.PORT}`);
});

import { DailySong } from '@prisma/client';
import prisma from '../lib/prisma';
import { Heardle, logger } from '../utils/logger';

// one query for everyone: going user by user took minutes, longer than guesses can stay blocked
export async function updateAllStreaks() {
  return await prisma.statistics.updateMany({
    // users whose guesses don't include the correct song, including those with no guesses
    where: {
      user: {
        guesses: {
          isNot: {
            songs: {
              some: {
                correctStatus: 'CORRECT'
              }
            }
          }
        }
      }
    },
    data: {
      currentStreak: 0
    }
  });
}

export async function resetGuesses() {
  // reset all users' guesses
  return await prisma.guessedSong.deleteMany({});
}

export async function getNextDailySong() {
  const nextDailySong = await prisma.dailySong.findUnique({
    where: {
      id: '1'
    }
  });
  if (!nextDailySong) throw new Error('Error finding next daily song');

  return nextDailySong;
}

export async function updateDailySong(nextDailySong: DailySong) {
  // set saved next daily song to current daily song
  return await prisma.dailySong.upsert({
    where: {
      id: '0'
    },
    update: {
      name: nextDailySong.name,
      album: nextDailySong.album,
      cover: nextDailySong.cover,
      link: nextDailySong.link,
      startTime: nextDailySong.startTime,
      heardleDay: nextDailySong.heardleDay
    },
    create: {
      name: nextDailySong.name,
      album: nextDailySong.album,
      cover: nextDailySong.cover,
      link: nextDailySong.link,
      startTime: nextDailySong.startTime,
      heardleDay: nextDailySong.heardleDay
    }
  });
}

export async function resetFirstCompletedDaily() {
  return await prisma.firstCompletedDaily.deleteMany({});
}

export async function updateDatabase() {
  try {
    logger(Heardle.Daily, 'Updating stats and daily song...');

    await updateAllStreaks();
    await resetGuesses();
    await resetFirstCompletedDaily();
    const nextDailySong = await getNextDailySong();
    await updateDailySong(nextDailySong);

    logger(Heardle.Daily, 'DONE');

    return { message: 'Successfully updated users and new daily song!' };
  } catch (error: unknown) {
    logger(Heardle.Daily, "Error updating today's database: ", error);
    throw new Error("Error updating today's database");
  }
}
